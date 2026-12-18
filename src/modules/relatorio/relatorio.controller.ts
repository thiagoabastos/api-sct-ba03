import { Controller, Get, ParseIntPipe, Query } from '@nestjs/common';
import { Permissao } from '../../common/decorators/permissao.decorator';
import { RelatorioService } from './relatorio.service';

@Controller('relatorios')
export class RelatorioController {
  constructor(private readonly relatorioService: RelatorioService) {}

  @Get('circuito/estatisticas')
  @Permissao('estatisticas_circuito_ver')
  getEstatisticasCircuito(@Query('eventoId', ParseIntPipe) eventoId: number) {
    return this.relatorioService.getEstatisticasCircuito(eventoId);
  }

  @Get('circuito/financeiro')
  @Permissao('estatisticas_circuito_ver')
  getFinanceiroCircuito(@Query('eventoId', ParseIntPipe) eventoId: number) {
    return this.relatorioService.getFinanceiroCircuito(eventoId);
  }

  @Get('congregacao/estatisticas')
  @Permissao('estatisticas_congregacao_ver')
  getEstatisticasCongregacao(
    @Query('eventoId', ParseIntPipe) eventoId: number,
    @Query('congregacaoId', ParseIntPipe) congregacaoId: number,
  ) {
    return this.relatorioService.getEstatisticasCongregacao(
      eventoId,
      congregacaoId,
    );
  }

  @Get('congregacao/financeiro')
  @Permissao('estatisticas_congregacao_ver')
  getFinanceiroCongregacao(
    @Query('eventoId', ParseIntPipe) eventoId: number,
    @Query('congregacaoId', ParseIntPipe) congregacaoId: number,
  ) {
    return this.relatorioService.getFinanceiroCongregacao(
      eventoId,
      congregacaoId,
    );
  }
}
