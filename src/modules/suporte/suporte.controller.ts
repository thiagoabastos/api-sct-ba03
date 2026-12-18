import { Body, Controller, Post, Request } from '@nestjs/common';
import { Permissao } from '../../common/decorators/permissao.decorator';
import { EnviarSugestaoDto } from './dto/enviar-sugestao.dto';
import { SuporteService } from './suporte.service';

@Controller('suporte')
export class SuporteController {
  constructor(private readonly suporteService: SuporteService) {}

  @Post('sugestao')
  @Permissao('suporte_enviar')
  enviarSugestao(@Body() dto: EnviarSugestaoDto, @Request() req: any) {
    const email = req.user?.email ?? 'usuario@sistema.com';
    return this.suporteService.enviarSugestao(email, dto);
  }
}
