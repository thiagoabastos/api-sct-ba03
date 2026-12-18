import {
  BadRequestException,
  Body,
  Controller,
  Post,
  Request,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { RelatarSugestaoDto } from './dto/relatar-sugestao.dto';
import { SuporteService } from './suporte.service';

const MIMES_PERMITIDOS = [
  'image/jpeg',
  'image/png',
  'image/pjpeg',
  'image/x-png',
];
const EXTENSOES_PERMITIDAS = /\.(jpe?g|png)$/i;

@Controller('email-relatar-sugestao')
export class EmailRelatarSugestaoController {
  constructor(private readonly suporteService: SuporteService) {}

  @Post()
  @UseInterceptors(FileInterceptor('arquivo'))
  async relatarSugestao(
    @Body() dto: RelatarSugestaoDto,
    @UploadedFile() arquivo: Express.Multer.File | undefined,
    @Request() req: any,
  ) {
    if (arquivo) {
      const extensaoValida = EXTENSOES_PERMITIDAS.test(arquivo.originalname);
      const mimeValido = MIMES_PERMITIDOS.includes(
        arquivo.mimetype.toLowerCase(),
      );

      if (!extensaoValida || !mimeValido) {
        throw new BadRequestException(
          'Formato de arquivo inválido. Apenas imagens .jpg, .jpeg e .png são permitidas.',
        );
      }
      if (arquivo.size > Math.floor(4.3 * 1000 * 1000)) {
        throw new BadRequestException('A imagem não pode ultrapassar 4.3MB.');
      }
    }

    return this.suporteService.relatarSugestao(
      req.user.id,
      dto.mensagem,
      arquivo,
    );
  }
}
