import { Body, Controller, Get, Patch } from '@nestjs/common';
import { Permissao } from '../../common/decorators/permissao.decorator';
import { ConfiguracaoGeralService } from './configuracao-geral.service';
import { UpdateConfiguracaoGeralDto } from './dto/update-configuracao-geral.dto';

@Controller('configuracoes-gerais')
export class ConfiguracaoGeralController {
  constructor(private readonly configService: ConfiguracaoGeralService) {}

  @Get()
  @Permissao('config_geral_ver')
  get() {
    return this.configService.get();
  }

  @Patch()
  @Permissao('config_geral_editar')
  update(@Body() dto: UpdateConfiguracaoGeralDto) {
    return this.configService.update(dto);
  }
}
