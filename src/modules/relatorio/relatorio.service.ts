import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { calcularResumoCobrancaArranjo } from '../arranjo-congregacao/utils/calculo-arranjo.util';

@Injectable()
export class RelatorioService {
  constructor(private readonly prisma: PrismaService) {}

  // ----------------------------------------------------------------
  // 1. ESTATÍSTICAS CONSOLIDADAS DO CIRCUITO
  // ----------------------------------------------------------------
  async getEstatisticasCircuito(eventoId: number) {
    const evento = await this.prisma.evento.findUnique({
      where: { id: eventoId },
      include: { eventoTipo: true },
    });

    if (!evento) {
      throw new NotFoundException('Evento não encontrado');
    }

    const tipoEvento = evento.eventoTipo.tipo;

    const congregações = await this.prisma.congregacao.findMany({
      where: {
        eventos: {
          some: {
            eventoId,
          },
        },
      },
      include: {
        arranjos: {
          where: { eventoId },
          include: {
            nomes: true,
          },
        },
      },
      orderBy: { nome: 'asc' },
    });

    let totalGeralCircuito = 0;
    let totalSextaCircuito = 0;
    let totalSabadoCircuito = 0;
    let totalDomingoCircuito = 0;
    let totalMenorGeralCircuito = 0;
    let totalMenorSextaCircuito = 0;
    let totalMenorSabadoCircuito = 0;
    let totalMenorDomingoCircuito = 0;

    const resultadoCongregacoes = congregações.map((c) => {
      const todosNomes = c.arranjos.flatMap((a) => a.nomes);
      let total = todosNomes.length;
      const sexta = todosNomes.filter((n) => n.sexta).length;
      const sabado = todosNomes.filter((n) => n.sabado).length;
      const domingo = todosNomes.filter((n) => n.domingo).length;

      const menorSexta = todosNomes.filter(
        (n) => n.menorIdade && n.sexta,
      ).length;
      const menorSabado = todosNomes.filter(
        (n) => n.menorIdade && n.sabado,
      ).length;
      const menorDomingo = todosNomes.filter(
        (n) => n.menorIdade && n.domingo,
      ).length;
      let menorGeral = todosNomes.filter((n) => n.menorIdade).length;
      if (tipoEvento === 'congresso') {
        total = sexta + sabado + domingo;
        menorGeral = menorSexta + menorSabado + menorDomingo;
      }

      totalGeralCircuito += total;
      totalSextaCircuito += sexta;
      totalSabadoCircuito += sabado;
      totalDomingoCircuito += domingo;
      totalMenorGeralCircuito += menorGeral;
      totalMenorSextaCircuito += menorSexta;
      totalMenorSabadoCircuito += menorSabado;
      totalMenorDomingoCircuito += menorDomingo;

      return {
        congregacaoId: c.id,
        nome: c.nome,
        totalPassageiros: total,
        sexta,
        sabado,
        domingo,
        menorIdade: {
          geral: menorGeral,
          sexta: menorSexta,
          sabado: menorSabado,
          domingo: menorDomingo,
        },
      };
    });

    return {
      eventoId,
      eventoTitulo: evento.eventoTipo.nome,
      tipoEvento: tipoEvento,
      ano: evento.ano,
      totaisCircuito: {
        geral: totalGeralCircuito,
        sexta: totalSextaCircuito,
        sabado: totalSabadoCircuito,
        domingo: totalDomingoCircuito,
        menorIdade: {
          geral: totalMenorGeralCircuito,
          sexta: totalMenorSextaCircuito,
          sabado: totalMenorSabadoCircuito,
          domingo: totalMenorDomingoCircuito,
        },
      },
      congregações: resultadoCongregacoes,
    };
  }

  // ----------------------------------------------------------------
  // 2. FINANCEIRO CONSOLIDADO DO CIRCUITO
  // ----------------------------------------------------------------
  async getFinanceiroCircuito(eventoId: number) {
    const evento = await this.prisma.evento.findUnique({
      where: { id: eventoId },
      include: { eventoTipo: true },
    });

    if (!evento) {
      throw new NotFoundException('Evento não encontrado');
    }

    const valorPassagem = Number(evento.valor ?? 0);

    const congregações = await this.prisma.congregacao.findMany({
      where: {
        eventos: {
          some: {
            eventoId,
          },
        },
      },
      include: {
        arranjos: {
          where: { eventoId },
          include: {
            nomes: true,
            pagamentos: true,
          },
        },
      },
      orderBy: { nome: 'asc' },
    });

    let totalDevidoCircuito = 0;
    let totalPagoCircuito = 0;

    const resultado = congregações.map((c) => {
      const todosNomes = c.arranjos.flatMap((a) => a.nomes);
      // Menores de idade não entram no cálculo; em congresso multiplica pelos dias
      const { totalPessoas: pagantes, totalDevido: valorDevido } =
        calcularResumoCobrancaArranjo(
          todosNomes,
          valorPassagem,
          evento.eventoTipo.tipo,
        );

      const todosPagamentos = c.arranjos.flatMap((a) => a.pagamentos);
      const valorPago = todosPagamentos.reduce(
        (acc, p) => acc + Number(p.valor),
        0,
      );

      const valorRestante = Math.max(0, valorDevido - valorPago);

      totalDevidoCircuito += valorDevido;
      totalPagoCircuito += valorPago;

      return {
        congregacaoId: c.id,
        nome: c.nome,
        totalPassageiros: todosNomes.length,
        totalPagantes: pagantes,
        valorDevido,
        valorPago,
        valorRestante,
      };
    });

    return {
      eventoId,
      eventoTitulo: evento.eventoTipo.nome,
      eventoTipo: evento.eventoTipo.tipo,
      valorPassagem,
      totalDevidoCircuito,
      totalPagoCircuito,
      totalRestanteCircuito: Math.max(
        0,
        totalDevidoCircuito - totalPagoCircuito,
      ),
      congregações: resultado,
    };
  }

  // ----------------------------------------------------------------
  // 3. ESTATÍSTICAS DA CONGREGAÇÃO
  // ----------------------------------------------------------------
  async getEstatisticasCongregacao(eventoId: number, congregacaoId: number) {
    const arranjos = await this.prisma.arranjoCongregacao.findMany({
      where: { eventoId, congregacaoId },
      include: { nomes: true },
    });

    const todosNomes = arranjos.flatMap((a) => a.nomes);
    const totalPessoas = todosNomes.length;
    const totalPagantes = todosNomes.filter((n) => !n.menorIdade).length;

    const arranjosPagos = arranjos.filter((a) => a.status === 'pago');
    const quantidadeQuePagaram = arranjosPagos
      .flatMap((a) => a.nomes)
      .filter((n) => !n.menorIdade).length;
    const quantidadeFaltaPagar = totalPagantes - quantidadeQuePagaram;

    const sexta = todosNomes.filter((n) => n.sexta).length;
    const sabado = todosNomes.filter((n) => n.sabado).length;
    const domingo = todosNomes.filter((n) => n.domingo).length;
    
    const menorGeral = todosNomes.filter((n) => n.menorIdade).length;
    const menorSexta = todosNomes.filter(
      (n) => n.menorIdade && n.sexta,
    ).length;
    const menorSabado = todosNomes.filter(
      (n) => n.menorIdade && n.sabado,
    ).length;
    const menorDomingo = todosNomes.filter(
      (n) => n.menorIdade && n.domingo,
    ).length;

    // if((sexta + sabado + domingo) > 0){
    //   totalPessoas = sexta + sabado + domingo;
    //   menorGeral = menorSexta + menorSabado + menorDomingo;
    // }


    return {
      eventoId,
      congregacaoId,
      totalPessoas,
      quantidadeQuePagaram,
      quantidadeFaltaPagar,
      menorIdade: {
        geral: menorGeral,
        sexta: menorSexta,
        sabado: menorSabado,
        domingo: menorDomingo,
      },
      porDia: {
        sexta,
        sabado,
        domingo,
      },
    };
  }

  // ----------------------------------------------------------------
  // 4. FINANCEIRO DA CONGREGAÇÃO
  // ----------------------------------------------------------------
  async getFinanceiroCongregacao(eventoId: number, congregacaoId: number) {
    const evento = await this.prisma.evento.findUnique({
      where: { id: eventoId },
      include: { eventoTipo: true },
    });

    if (!evento) {
      throw new NotFoundException('Evento não encontrado');
    }

    const valorPassagem = Number(evento.valor ?? 0);

    const arranjos = await this.prisma.arranjoCongregacao.findMany({
      where: { eventoId, congregacaoId },
      include: {
        nomes: true,
        pagamentos: {
          include: { formaPagamento: true },
        },
      },
    });

    const todosNomes = arranjos.flatMap((a) => a.nomes);
    const { totalPessoas: pagantes, totalDevido: custoTotal } =
      calcularResumoCobrancaArranjo(
        todosNomes,
        valorPassagem,
        evento.eventoTipo.tipo,
      );

    const todosPagamentos = arranjos.flatMap((a) => a.pagamentos);
    const totalPago = todosPagamentos.reduce(
      (acc, p) => acc + Number(p.valor),
      0,
    );

    // Agrupamento por forma de pagamento (PIX, Dinheiro, etc.)
    const porFormaPagamento: Record<string, number> = {};
    for (const p of todosPagamentos) {
      const formaNome = p.formaPagamento.nome;
      porFormaPagamento[formaNome] =
        (porFormaPagamento[formaNome] ?? 0) + Number(p.valor);
    }

    const valorRestante = Math.max(0, custoTotal - totalPago);

    return {
      eventoId,
      congregacaoId,
      valorPassagem,
      totalPassageiros: todosNomes.length,
      totalPagantes: pagantes,
      custoTotal,
      totalPago,
      valorRestante,
      porFormaPagamento,
    };
  }
}
