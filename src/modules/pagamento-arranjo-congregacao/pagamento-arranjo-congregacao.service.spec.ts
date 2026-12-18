import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { PagamentoArranjoCongregacaoService } from './pagamento-arranjo-congregacao.service';
import { PrismaService } from '../../prisma/prisma.service';

describe('PagamentoArranjoCongregacaoService - update', () => {
  let service: PagamentoArranjoCongregacaoService;
  let prisma: {
    pagamentoArranjoCongregacao: {
      findUnique: jest.Mock;
      update: jest.Mock;
    };
    arranjoCongregacao: {
      findUnique: jest.Mock;
      update: jest.Mock;
    };
    formaPagamento: {
      findUnique: jest.Mock;
    };
  };

  const mockPagamento = {
    id: 1,
    valor: 50,
    formaPagamentoId: 1,
    arranjoCongregacaoId: 10,
    formaPagamento: { id: 1, nome: 'Dinheiro' },
    arranjoCongregacao: {
      id: 10,
      status: 'pendente',
      congregacao: { id: 1, nome: 'Central' },
      evento: { id: 2, ano: 2026, valor: 50, eventoTipo: { id: 1, nome: 'Assembleia' } },
    },
  };

  beforeEach(async () => {
    prisma = {
      pagamentoArranjoCongregacao: {
        findUnique: jest.fn(),
        update: jest.fn(),
      },
      arranjoCongregacao: {
        findUnique: jest.fn(),
        update: jest.fn(),
      },
      formaPagamento: {
        findUnique: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PagamentoArranjoCongregacaoService,
        {
          provide: PrismaService,
          useValue: prisma,
        },
      ],
    }).compile();

    service = module.get<PagamentoArranjoCongregacaoService>(
      PagamentoArranjoCongregacaoService,
    );
  });

  it('deve atualizar o valor do pagamento e recalcular o status do arranjo', async () => {
    prisma.pagamentoArranjoCongregacao.findUnique.mockResolvedValue({
      id: 1,
      arranjoCongregacaoId: 10,
      valor: 50,
      formaPagamentoId: 1,
    });
    prisma.pagamentoArranjoCongregacao.update.mockResolvedValue({
      ...mockPagamento,
      valor: 100,
    });
    prisma.arranjoCongregacao.findUnique.mockResolvedValue({
      id: 10,
      evento: { valor: 50 },
      pagamentos: [{ valor: 100 }],
      _count: { nomes: 2 },
    });
    prisma.arranjoCongregacao.update.mockResolvedValue({});

    const result = await service.update(1, { valor: 100 });

    expect(result.valor).toBe(100);
    expect(prisma.pagamentoArranjoCongregacao.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { valor: 100 },
      select: expect.any(Object),
    });
    expect(prisma.arranjoCongregacao.findUnique).toHaveBeenCalledWith({
      where: { id: 10 },
      include: expect.any(Object),
    });
  });

  it('deve atualizar a forma de pagamento após validar existência', async () => {
    prisma.pagamentoArranjoCongregacao.findUnique.mockResolvedValue({
      id: 1,
      arranjoCongregacaoId: 10,
      valor: 50,
      formaPagamentoId: 1,
    });
    prisma.formaPagamento.findUnique.mockResolvedValue({ id: 2, nome: 'PIX' });
    prisma.pagamentoArranjoCongregacao.update.mockResolvedValue({
      ...mockPagamento,
      formaPagamentoId: 2,
    });
    prisma.arranjoCongregacao.findUnique.mockResolvedValue({
      id: 10,
      evento: { valor: 50 },
      pagamentos: [{ valor: 50 }],
      _count: { nomes: 1 },
    });

    const result = await service.update(1, { formaPagamentoId: 2 });

    expect(prisma.formaPagamento.findUnique).toHaveBeenCalledWith({
      where: { id: 2 },
    });
    expect(prisma.pagamentoArranjoCongregacao.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { formaPagamento: { connect: { id: 2 } } },
      select: expect.any(Object),
    });
  });

  it('deve recalcular status de ambos os arranjos se o pagamento mudar de arranjo', async () => {
    prisma.pagamentoArranjoCongregacao.findUnique.mockResolvedValue({
      id: 1,
      arranjoCongregacaoId: 10,
      valor: 50,
      formaPagamentoId: 1,
    });
    prisma.arranjoCongregacao.findUnique
      .mockResolvedValueOnce({ id: 20 }) // validarArranjo(20)
      .mockResolvedValueOnce({
        // recalcularStatus(20)
        id: 20,
        evento: { valor: 50 },
        pagamentos: [{ valor: 50 }],
        _count: { nomes: 1 },
      })
      .mockResolvedValueOnce({
        // recalcularStatus(10)
        id: 10,
        evento: { valor: 50 },
        pagamentos: [],
        _count: { nomes: 1 },
      });
    prisma.pagamentoArranjoCongregacao.update.mockResolvedValue({
      ...mockPagamento,
      arranjoCongregacaoId: 20,
    });

    await service.update(1, { arranjoCongregacaoId: 20 });

    expect(prisma.arranjoCongregacao.update).toHaveBeenCalledTimes(2);
  });

  it('deve lançar NotFoundException se o pagamento não existir', async () => {
    prisma.pagamentoArranjoCongregacao.findUnique.mockResolvedValue(null);

    await expect(service.update(999, { valor: 100 })).rejects.toThrow(
      new NotFoundException('Pagamento #999 não encontrado'),
    );
  });

  it('deve lançar BadRequestException se o valor for menor ou igual a zero', async () => {
    prisma.pagamentoArranjoCongregacao.findUnique.mockResolvedValue({
      id: 1,
      arranjoCongregacaoId: 10,
      valor: 50,
      formaPagamentoId: 1,
    });

    await expect(service.update(1, { valor: 0 })).rejects.toThrow(
      new BadRequestException('Valor do pagamento deve ser maior que zero'),
    );

    await expect(service.update(1, { valor: -10 })).rejects.toThrow(
      new BadRequestException('Valor do pagamento deve ser maior que zero'),
    );
  });
});

