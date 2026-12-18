import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { MarcarChecklistDto } from './dto/marcar-checklist.dto';

@Injectable()
export class ChecklistService {
  constructor(private readonly prisma: PrismaService) {}

  async getListaChamada(eventoId: number, carro: string, dia?: string) {
    // Filtro base: evento e carro correspondente
    const whereClause: any = {
      arranjoCongregacao: {
        eventoId,
      },
    };

    if (dia === 'sexta') {
      whereClause.OR = [{ carroSexta: carro }, { carro: carro, sexta: true }];
    } else if (dia === 'sabado') {
      whereClause.OR = [{ carroSabado: carro }, { carro: carro, sabado: true }];
    } else if (dia === 'domingo') {
      whereClause.OR = [
        { carroDomingo: carro },
        { carro: carro, domingo: true },
      ];
    } else {
      whereClause.OR = [
        { carro: carro },
        { carroSexta: carro },
        { carroSabado: carro },
        { carroDomingo: carro },
      ];
    }

    const passageiros = await this.prisma.nomeArranjoCongregacao.findMany({
      where: whereClause,
      include: {
        pessoa: {
          select: {
            id: true,
            nome: true,
          },
        },
        arranjoCongregacao: {
          select: {
            id: true,
            congregacaoId: true,
            status: true,
            observacoes: true,
          },
        },
      },
      orderBy: {
        pessoa: {
          nome: 'asc',
        },
      },
    });

    return passageiros.map((p) => {
      let idaAtual = p.ida;
      let voltaAtual = p.volta;
      let obsAtual = p.observacao;

      if (dia === 'sexta') {
        idaAtual = p.idaSexta;
        voltaAtual = p.voltaSexta;
        obsAtual = p.observacaoSexta ?? p.observacao;
      } else if (dia === 'sabado') {
        idaAtual = p.idaSabado;
        voltaAtual = p.voltaSabado;
        obsAtual = p.observacaoSabado ?? p.observacao;
      } else if (dia === 'domingo') {
        idaAtual = p.idaDomingo;
        voltaAtual = p.voltaDomingo;
        obsAtual = p.observacaoDomingo ?? p.observacao;
      }

      return {
        id: p.id,
        pessoaId: p.pessoaId,
        nome: p.pessoa.nome,
        menorIdade: p.menorIdade,
        carro: p.carro,
        diaSelecionado: dia ?? 'geral',
        ida: idaAtual,
        volta: voltaAtual,
        observacao: obsAtual,
        arranjoId: p.arranjoCongregacaoId,
        congregacaoId: p.arranjoCongregacao.congregacaoId,
        statusPagamento: p.arranjoCongregacao.status,
      };
    });
  }

  async marcarPresenca(dto: MarcarChecklistDto) {
    const passageiro = await this.prisma.nomeArranjoCongregacao.findUnique({
      where: { id: dto.nomeArranjoId },
    });

    if (!passageiro) {
      throw new NotFoundException('Passageiro não encontrado no arranjo');
    }

    const dataUpdate: any = {};

    if (dto.dia === 'sexta') {
      if (dto.ida !== undefined) dataUpdate.idaSexta = dto.ida;
      if (dto.volta !== undefined) dataUpdate.voltaSexta = dto.volta;
      if (dto.observacao !== undefined)
        dataUpdate.observacaoSexta = dto.observacao;
    } else if (dto.dia === 'sabado') {
      if (dto.ida !== undefined) dataUpdate.idaSabado = dto.ida;
      if (dto.volta !== undefined) dataUpdate.voltaSabado = dto.volta;
      if (dto.observacao !== undefined)
        dataUpdate.observacaoSabado = dto.observacao;
    } else if (dto.dia === 'domingo') {
      if (dto.ida !== undefined) dataUpdate.idaDomingo = dto.ida;
      if (dto.volta !== undefined) dataUpdate.voltaDomingo = dto.volta;
      if (dto.observacao !== undefined)
        dataUpdate.observacaoDomingo = dto.observacao;
    } else {
      if (dto.ida !== undefined) dataUpdate.ida = dto.ida;
      if (dto.volta !== undefined) dataUpdate.volta = dto.volta;
      if (dto.observacao !== undefined) dataUpdate.observacao = dto.observacao;
    }

    const atualizado = await this.prisma.nomeArranjoCongregacao.update({
      where: { id: dto.nomeArranjoId },
      data: dataUpdate,
      include: {
        pessoa: {
          select: { id: true, nome: true },
        },
      },
    });

    return {
      success: true,
      mensagem: 'Presença atualizada com sucesso',
      item: atualizado,
    };
  }
}
