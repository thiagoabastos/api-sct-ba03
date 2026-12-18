import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { DriveService } from '../drive/drive.service';
import { CreateDocumentoDto } from './dto/create-documento.dto';
import { UpdateDocumentoDto } from './dto/update-documento.dto';
import { DocumentoFiltros } from './interfaces/documento-filtros.interface';

@Injectable()
export class DocumentoService {
  private readonly logger = new Logger(DocumentoService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly driveService: DriveService,
  ) {}

  async create(dto: CreateDocumentoDto, file?: Express.Multer.File) {
    const existe = await this.prisma.documento.findUnique({
      where: { nome: dto.nome },
    });

    if (existe) {
      throw new ConflictException(
        `Já existe um documento com o nome "${dto.nome}"`,
      );
    }

    let url = dto.url;
    let googleDriveFileId: string | null = null;

    if (file) {
      this.logger.log(
        `Fazendo upload do arquivo "${file.originalname}" para o Google Drive...`,
      );
      const driveFile = await this.driveService.uploadFile(file);
      googleDriveFileId = driveFile.id;

      // Gera link de visualização ou adota o endpoint de streaming seguro
      url = driveFile.webViewLink ?? `/api/drive/${driveFile.id}/stream`;
    } else if (!url) {
      throw new BadRequestException(
        'É obrigatório enviar um arquivo (campo "file") ou informar uma URL para o documento.',
      );
    }

    return this.prisma.documento.create({
      data: {
        nome: dto.nome,
        url,
        googleDriveFileId,
      },
      include: {
        googleDriveFile: true,
      },
    });
  }

  async findAll(filtros: DocumentoFiltros = {}) {
    const { nome, page = 1, limit = 20 } = filtros;
    const skip = (page - 1) * limit;

    const where = {
      ...(nome && { nome: { contains: nome, mode: 'insensitive' as const } }),
    };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.documento.findMany({
        where,
        orderBy: { nome: 'asc' },
        skip,
        take: limit,
        include: {
          googleDriveFile: true,
        },
      }),
      this.prisma.documento.count({ where }),
    ]);

    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: number) {
    const documento = await this.prisma.documento.findUnique({
      where: { id },
      include: {
        googleDriveFile: true,
      },
    });

    if (!documento) {
      throw new NotFoundException(`Documento #${id} não encontrado`);
    }

    return documento;
  }

  async update(
    id: number,
    dto: UpdateDocumentoDto,
    file?: Express.Multer.File,
  ) {
    const documento = await this.findOne(id);

    if (dto.nome && dto.nome !== documento.nome) {
      const existe = await this.prisma.documento.findUnique({
        where: { nome: dto.nome },
      });

      if (existe) {
        throw new ConflictException(
          `Já existe um documento com o nome "${dto.nome}"`,
        );
      }
    }

    let url = dto.url !== undefined ? dto.url : documento.url;
    let googleDriveFileId = documento.googleDriveFileId;

    if (file) {
      this.logger.log(
        `Atualizando arquivo do documento #${id} no Google Drive...`,
      );
      const newDriveFile = await this.driveService.uploadFile(file);

      // Se havia um arquivo anterior no Drive, remove para evitar arquivos órfãos
      if (documento.googleDriveFileId) {
        this.logger.log(
          `Excluindo arquivo anterior do Drive: ${documento.googleDriveFileId}`,
        );
        await this.driveService
          .deleteFile(documento.googleDriveFileId)
          .catch((err) =>
            this.logger.warn(
              `Não foi possível excluir o arquivo anterior do Drive: ${err?.message}`,
            ),
          );
      }

      googleDriveFileId = newDriveFile.id;
      url = newDriveFile.webViewLink ?? `/api/drive/${newDriveFile.id}/stream`;
    }

    return this.prisma.documento.update({
      where: { id },
      data: {
        ...(dto.nome && { nome: dto.nome }),
        url,
        googleDriveFileId,
      },
      include: {
        googleDriveFile: true,
      },
    });
  }

  async remove(id: number): Promise<void> {
    const documento = await this.findOne(id);

    // Se o documento estiver vinculado a um arquivo do Google Drive, exclui do Drive
    if (documento.googleDriveFileId) {
      this.logger.log(
        `Excluindo arquivo associado do Google Drive: ${documento.googleDriveFileId}`,
      );
      await this.driveService
        .deleteFile(documento.googleDriveFileId)
        .catch((err) =>
          this.logger.warn(
            `Aviso ao excluir arquivo do Google Drive: ${err?.message}`,
          ),
        );
    }

    await this.prisma.documento.delete({ where: { id } });
  }
}
