import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  Query,
  UploadedFile,
  UseInterceptors,
  Res,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { Permissao } from '../../common/decorators/permissao.decorator';
import { DriveService } from './drive.service';
import { FileValidationPipe } from './pipes/file-validation.pipe';
import { DriveFiltrosDto } from './dto/drive-filtros.dto';

@Controller('drive')
export class DriveController {
  constructor(private readonly driveService: DriveService) {}

  /**
   * Upload de arquivo para o Google Drive e persistência de metadados no PostgreSQL.
   */
  @Post('upload')
  @Permissao('documento_criar')
  @UseInterceptors(FileInterceptor('file'))
  async upload(
    @UploadedFile(new FileValidationPipe())
    file: Express.Multer.File,
  ) {
    return this.driveService.uploadFile(file);
  }

  /**
   * Streaming direto do arquivo do Google Drive para o cliente HTTP (seguro, sem expor link do Drive).
   */
  @Get(':id/stream')
  @Permissao('documento_ver')
  async streamFile(
    @Param('id', ParseUUIDPipe) id: string,
    @Res() res: Response,
  ) {
    const { fileRecord, stream } = await this.driveService.getFileStream(id);

    res.set({
      'Content-Type': fileRecord.mimeType,
      'Content-Disposition': `inline; filename="${encodeURIComponent(fileRecord.originalName)}"`,
      'Content-Length': fileRecord.size.toString(),
      'Cache-Control': 'private, max-age=3600',
    });

    stream.pipe(res);
  }

  /**
   * Obtém metadados do arquivo cadastrado.
   */
  @Get(':id')
  @Permissao('documento_ver')
  async getMetadata(@Param('id', ParseUUIDPipe) id: string) {
    return this.driveService.getFileMetadata(id);
  }

  /**
   * Lista arquivos cadastrados com paginação e busca por nome.
   */
  @Get()
  @Permissao('documento_ver')
  async listAll(@Query() filtros: DriveFiltrosDto) {
    return this.driveService.findAll(filtros);
  }

  /**
   * Exclui o arquivo do Google Drive e do banco de dados local.
   */
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @Permissao('documento_excluir')
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.driveService.deleteFile(id);
  }

  /**
   * Gera permissão pública para visualização direta do arquivo e retorna link.
   */
  @Post(':id/link-publico')
  @Permissao('documento_editar')
  async generatePublicLink(@Param('id', ParseUUIDPipe) id: string) {
    return this.driveService.generatePublicLink(id);
  }
}
