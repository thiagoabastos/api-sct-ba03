import {
  Injectable,
  Inject,
  NotFoundException,
  InternalServerErrorException,
  BadGatewayException,
  Logger,
} from '@nestjs/common';
import { drive_v3 } from 'googleapis';
import { Readable } from 'stream';
import { PrismaService } from '../../prisma/prisma.service';
import {
  GOOGLE_DRIVE_CLIENT,
  DEFAULT_DRIVE_FOLDER_ID,
} from './drive.constants';
import { DriveFiltrosDto } from './dto/drive-filtros.dto';
import { DriveFileResponseDto } from './dto/drive-file-response.dto';

@Injectable()
export class DriveService {
  private readonly logger = new Logger(DriveService.name);

  constructor(
    @Inject(GOOGLE_DRIVE_CLIENT)
    private readonly driveClient: drive_v3.Drive,
    private readonly prisma: PrismaService,
  ) {}

  /**
   * Faz upload de arquivo diretamente para o Google Drive via streaming em memória
   * e persiste os metadados no banco de dados PostgreSQL via Prisma.
   */
  async uploadFile(
    file: Express.Multer.File,
    folderIdCustom?: string,
  ): Promise<DriveFileResponseDto> {
    const targetFolderId =
      folderIdCustom ||
      process.env.GOOGLE_DRIVE_FOLDER_ID ||
      DEFAULT_DRIVE_FOLDER_ID;

    if (!targetFolderId) {
      throw new InternalServerErrorException(
        'A variável GOOGLE_DRIVE_FOLDER_ID não está configurada no arquivo .env.',
      );
    }

    // Converte o buffer do Multer em stream legível diretamente (sem arquivos temporários em disco)
    const fileStream = Readable.from(file.buffer);

    let driveResponse;
    try {
      driveResponse = await this.driveClient.files.create({
        requestBody: {
          name: file.originalname,
          parents: targetFolderId ? [targetFolderId] : undefined,
        },
        media: {
          mimeType: file.mimetype,
          body: fileStream,
        },
        fields: 'id, name, mimeType, size, webViewLink, webContentLink',
      });
    } catch (error: any) {
      this.logger.error(
        `Erro ao enviar arquivo para o Google Drive: ${error?.message}`,
        error?.stack,
      );
      if (error?.code === 403 || error?.code === 404) {
        throw new BadGatewayException(
          `Falha de comunicação com o Google Drive (${error?.message}). Verifique as permissões da Service Account na pasta de destino.`,
        );
      }
      throw new InternalServerErrorException(
        `Não foi possível concluir o upload no Google Drive: ${error?.message || 'Erro desconhecido'}`,
      );
    }

    const googleDriveFileId = driveResponse.data.id;
    if (!googleDriveFileId) {
      throw new InternalServerErrorException(
        'O Google Drive não retornou um ID para o arquivo enviado.',
      );
    }

    // Persiste os metadados no PostgreSQL
    const savedRecord = await this.prisma.googleDriveFile.create({
      data: {
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        googleDriveFileId,
        webViewLink: driveResponse.data.webViewLink ?? null,
      },
    });

    this.logger.log(
      `Arquivo salvo com sucesso: ${savedRecord.originalName} (ID local: ${savedRecord.id}, Drive ID: ${googleDriveFileId})`,
    );

    return savedRecord;
  }

  /**
   * Obtém o stream direto do arquivo a partir do Google Drive para repassar ao cliente via HTTP.
   */
  async getFileStream(id: string): Promise<{
    fileRecord: DriveFileResponseDto;
    stream: Readable;
  }> {
    const fileRecord = await this.getFileMetadata(id);

    try {
      const response = await this.driveClient.files.get(
        {
          fileId: fileRecord.googleDriveFileId,
          alt: 'media',
        },
        { responseType: 'stream' },
      );

      return {
        fileRecord,
        stream: response.data,
      };
    } catch (error: any) {
      this.logger.error(
        `Erro ao obter stream do arquivo ${fileRecord.googleDriveFileId} no Drive: ${error?.message}`,
      );
      if (error?.code === 404) {
        throw new NotFoundException(
          'O arquivo não foi encontrado nos servidores do Google Drive.',
        );
      }
      throw new BadGatewayException(
        `Falha ao transmitir arquivo do Google Drive: ${error?.message || 'Erro desconhecido'}`,
      );
    }
  }

  /**
   * Obtém os metadados cadastrados de um arquivo pelo ID (UUID).
   */
  async getFileMetadata(id: string): Promise<DriveFileResponseDto> {
    const fileRecord = await this.prisma.googleDriveFile.findUnique({
      where: { id },
    });

    if (!fileRecord) {
      throw new NotFoundException(`Arquivo com ID ${id} não foi encontrado.`);
    }

    return fileRecord;
  }

  /**
   * Lista os arquivos salvos com paginação e busca por nome original.
   */
  async findAll(filtros: DriveFiltrosDto = {}) {
    const { nome, page = 1, limit = 20 } = filtros;
    const skip = (page - 1) * limit;

    const where = {
      ...(nome && {
        originalName: { contains: nome, mode: 'insensitive' as const },
      }),
    };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.googleDriveFile.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.googleDriveFile.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Remove o arquivo do Google Drive e em seguida deleta o registro no PostgreSQL.
   */
  async deleteFile(id: string): Promise<{ message: string }> {
    const fileRecord = await this.getFileMetadata(id);

    // Tenta excluir do Google Drive
    try {
      await this.driveClient.files.delete({
        fileId: fileRecord.googleDriveFileId,
      });
      this.logger.log(
        `Arquivo removido do Google Drive: ${fileRecord.googleDriveFileId}`,
      );
    } catch (error: any) {
      // Se já foi deletado diretamente no Drive (404), apenas registra log e prossegue para limpar no banco
      if (error?.code === 404) {
        this.logger.warn(
          `Arquivo ${fileRecord.googleDriveFileId} já não existia no Google Drive. Removendo do banco de dados local.`,
        );
      } else {
        this.logger.error(
          `Erro ao deletar arquivo ${fileRecord.googleDriveFileId} no Google Drive: ${error?.message}`,
        );
        throw new BadGatewayException(
          `Falha ao excluir o arquivo no Google Drive: ${error?.message}`,
        );
      }
    }

    // Exclui o registro no banco de dados
    await this.prisma.googleDriveFile.delete({
      where: { id },
    });

    return { message: 'Arquivo excluído com sucesso.' };
  }

  /**
   * Torna o arquivo acessível publicamente para leitura e retorna o webViewLink.
   */
  async generatePublicLink(id: string): Promise<{ webViewLink: string }> {
    const fileRecord = await this.getFileMetadata(id);

    try {
      await this.driveClient.permissions.create({
        fileId: fileRecord.googleDriveFileId,
        requestBody: {
          role: 'reader',
          type: 'anyone',
        },
      });

      const updatedFile = await this.driveClient.files.get({
        fileId: fileRecord.googleDriveFileId,
        fields: 'webViewLink',
      });

      const link = updatedFile.data.webViewLink ?? fileRecord.webViewLink ?? '';

      // Atualiza no banco
      await this.prisma.googleDriveFile.update({
        where: { id },
        data: { webViewLink: link },
      });

      return { webViewLink: link };
    } catch (error: any) {
      this.logger.error(
        `Erro ao gerar link público para ${id}: ${error?.message}`,
      );
      throw new BadGatewayException(
        `Falha ao gerar link público: ${error?.message}`,
      );
    }
  }
}
