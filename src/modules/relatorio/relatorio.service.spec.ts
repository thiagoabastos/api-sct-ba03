import { Test, TestingModule } from '@nestjs/testing';
import { RelatorioService } from './relatorio.service';
import { PrismaService } from '../../prisma/prisma.service';

describe('RelatorioService - getEstatisticasCongregacao', () => {
  let service: RelatorioService;
  let prisma: {
    arranjoCongregacao: { findMany: jest.Mock };
  };

  beforeEach(async () => {
    prisma = {
      arranjoCongregacao: {
        findMany: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RelatorioService,
        {
          provide: PrismaService,
          useValue: prisma,
        },
      ],
    }).compile();

    service = module.get<RelatorioService>(RelatorioService);
  });

  it('deve calcular corretamente menores de idade no geral e por dia', async () => {
    prisma.arranjoCongregacao.findMany.mockResolvedValue([
      {
        id: 1,
        status: 'pago',
        nomes: [
          // Adulto sexta e sábado
          { menorIdade: false, sexta: true, sabado: true, domingo: false },
          // Menor sexta, sábado e domingo
          { menorIdade: true, sexta: true, sabado: true, domingo: true },
          // Menor apenas sábado
          { menorIdade: true, sexta: false, sabado: true, domingo: false },
        ],
      },
      {
        id: 2,
        status: 'pendente',
        nomes: [
          // Menor apenas domingo
          { menorIdade: true, sexta: false, sabado: false, domingo: true },
          // Adulto domingo
          { menorIdade: false, sexta: false, sabado: false, domingo: true },
        ],
      },
    ]);

    const result = await service.getEstatisticasCongregacao(10, 20);

    expect(result).toEqual({
      eventoId: 10,
      congregacaoId: 20,
      totalPessoas: 5,
      quantidadeQuePagaram: 1, // apenas 1 adulto no arranjo pago (menores não contam)
      quantidadeFaltaPagar: 1, // apenas 1 adulto no arranjo pendente (menores não contam)
      menorIdade: {
        geral: 3, // 3 menores no total
        sexta: 1, // 1 menor na sexta
        sabado: 2, // 2 menores no sábado
        domingo: 2, // 2 menores no domingo
      },
      porDia: {
        sexta: 2,
        sabado: 3,
        domingo: 3,
      },
    });
  });

  it('deve retornar zeros em menorIdade quando não houver passageiros menores de idade', async () => {
    prisma.arranjoCongregacao.findMany.mockResolvedValue([
      {
        id: 1,
        status: 'pago',
        nomes: [
          { menorIdade: false, sexta: true, sabado: true, domingo: true },
          { menorIdade: false, sexta: false, sabado: true, domingo: true },
        ],
      },
    ]);

    const result = await service.getEstatisticasCongregacao(10, 20);

    expect(result.menorIdade).toEqual({
      geral: 0,
      sexta: 0,
      sabado: 0,
      domingo: 0,
    });
    expect(result.totalPessoas).toBe(2);
    expect(result.quantidadeQuePagaram).toBe(2);
    expect(result.quantidadeFaltaPagar).toBe(0);
  });
});

