import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { AjusteCarro } from '@prisma/client';
import { OrganizarCarroService } from './organizar-carro.service';
import { PrismaService } from '../../prisma/prisma.service';

describe('OrganizarCarroService - empresaId e ajuste', () => {
  let service: OrganizarCarroService;
  let prisma: {
    usuario: { findUnique: jest.Mock };
    evento: { findUnique: jest.Mock };
    congregacao: { findUnique: jest.Mock; findMany: jest.Mock };
    empresa: { findUnique: jest.Mock };
    organizarCarro: {
      findFirst: jest.Mock;
      findUnique: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
    };
    ajustePassageiro: {
      findFirst: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
      delete: jest.Mock;
    };
  };

  beforeEach(async () => {
    prisma = {
      usuario: { findUnique: jest.fn().mockResolvedValue({ id: 1 }) },
      evento: { findUnique: jest.fn().mockResolvedValue({ id: 2 }) },
      congregacao: {
        findUnique: jest.fn().mockResolvedValue({ id: 3 }),
        findMany: jest.fn().mockResolvedValue([{ id: 3 }, { id: 4 }]),
      },
      empresa: { findUnique: jest.fn().mockResolvedValue({ id: 5 }) },
      organizarCarro: {
        findFirst: jest.fn().mockResolvedValue(null),
        findUnique: jest.fn().mockResolvedValue({ id: 10 }),
        create: jest.fn().mockResolvedValue({ id: 10 }),
        update: jest.fn().mockResolvedValue({ id: 10 }),
      },
      ajustePassageiro: {
        findFirst: jest.fn(),
        create: jest.fn().mockResolvedValue({ id: 1, quantidadePessoas: 5 }),
        update: jest.fn().mockResolvedValue({ id: 1, quantidadePessoas: 8 }),
        delete: jest.fn().mockResolvedValue({ id: 1 }),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrganizarCarroService,
        {
          provide: PrismaService,
          useValue: prisma,
        },
      ],
    }).compile();

    service = module.get<OrganizarCarroService>(OrganizarCarroService);
  });

  it('deve criar organização de carro conectando empresa e salvando ajuste', async () => {
    await service.create({
      capitaoId: 1,
      eventoId: 2,
      congregacaoId: 3,
      empresaId: 5,
      ajuste: AjusteCarro.pegar,
      carro: '01',
    });

    expect(prisma.empresa.findUnique).toHaveBeenCalledWith({
      where: { id: 5 },
    });
    expect(prisma.organizarCarro.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        ajuste: AjusteCarro.pegar,
        carro: '01',
        capitao: { connect: { id: 1 } },
        evento: { connect: { id: 2 } },
        congregacao: { connect: { id: 3 } },
        empresa: { connect: { id: 5 } },
      }),
      select: expect.any(Object),
    });
  });

  it('deve lançar NotFoundException ao criar com empresaId inexistente', async () => {
    prisma.empresa.findUnique.mockResolvedValue(null);

    await expect(
      service.create({
        capitaoId: 1,
        eventoId: 2,
        congregacaoId: 3,
        empresaId: 999,
      }),
    ).rejects.toThrow(new NotFoundException('Empresa #999 não encontrada'));
    expect(prisma.organizarCarro.create).not.toHaveBeenCalled();
  });

  it('deve atualizar ajuste e desconectar empresa quando empresaId for null', async () => {
    await service.update(10, {
      empresaId: null,
      ajuste: AjusteCarro.ira,
    });

    expect(prisma.organizarCarro.update).toHaveBeenCalledWith({
      where: { id: 10 },
      data: expect.objectContaining({
        ajuste: AjusteCarro.ira,
        empresa: { disconnect: true },
      }),
      select: expect.any(Object),
    });
  });

  it('deve criar organização de carro com ajustesPassageiros', async () => {
    await service.create({
      capitaoId: 1,
      eventoId: 2,
      congregacaoId: 3,
      ajustesPassageiros: [
        { congregacaoId: 3, quantidadePessoas: 5 },
        { congregacaoId: 4, quantidadePessoas: 10 },
      ],
    });

    expect(prisma.congregacao.findMany).toHaveBeenCalledWith({
      where: { id: { in: [3, 4] } },
      select: { id: true },
    });
    expect(prisma.organizarCarro.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        ajustesPassageiros: {
          create: [
            { quantidadePessoas: 5, congregacao: { connect: { id: 3 } } },
            { quantidadePessoas: 10, congregacao: { connect: { id: 4 } } },
          ],
        },
      }),
      select: expect.any(Object),
    });
  });

  it('deve lançar NotFoundException ao criar com congregacaoId de ajuste inexistente', async () => {
    prisma.congregacao.findMany.mockResolvedValue([{ id: 3 }]);

    await expect(
      service.create({
        capitaoId: 1,
        eventoId: 2,
        congregacaoId: 3,
        ajustesPassageiros: [
          { congregacaoId: 3, quantidadePessoas: 5 },
          { congregacaoId: 99, quantidadePessoas: 2 },
        ],
      }),
    ).rejects.toThrow(
      new NotFoundException('Congregação(ões) não encontrada(s): 99'),
    );
  });

  it('deve substituir ajustesPassageiros ao atualizar organização de carro', async () => {
    prisma.congregacao.findMany.mockResolvedValue([{ id: 3 }]);

    await service.update(10, {
      ajustesPassageiros: [{ congregacaoId: 3, quantidadePessoas: 12 }],
    });

    expect(prisma.organizarCarro.update).toHaveBeenCalledWith({
      where: { id: 10 },
      data: expect.objectContaining({
        ajustesPassageiros: {
          deleteMany: {},
          create: [
            { quantidadePessoas: 12, congregacao: { connect: { id: 3 } } },
          ],
        },
      }),
      select: expect.any(Object),
    });
  });

  it('deve adicionar, atualizar e remover ajustePassageiro individualmente', async () => {
    const added = await service.adicionarAjustePassageiro(10, {
      congregacaoId: 3,
      quantidadePessoas: 5,
    });
    expect(added).toEqual({ id: 1, quantidadePessoas: 5 });

    prisma.ajustePassageiro.findFirst.mockResolvedValue({
      id: 1,
      organizarCarroId: 10,
    });

    const updated = await service.atualizarAjustePassageiro(10, 1, {
      quantidadePessoas: 8,
    });
    expect(updated).toEqual({ id: 1, quantidadePessoas: 8 });

    await service.removerAjustePassageiro(10, 1);
    expect(prisma.ajustePassageiro.delete).toHaveBeenCalledWith({
      where: { id: 1 },
    });
  });

  it('deve lançar NotFoundException se ajuste não pertencer ao carro na atualização/remoção', async () => {
    prisma.ajustePassageiro.findFirst.mockResolvedValue(null);

    await expect(
      service.atualizarAjustePassageiro(10, 99, { quantidadePessoas: 4 }),
    ).rejects.toThrow(
      new NotFoundException(
        'Ajuste de passageiros não encontrado para este carro',
      ),
    );

    await expect(service.removerAjustePassageiro(10, 99)).rejects.toThrow(
      new NotFoundException(
        'Ajuste de passageiros não encontrado para este carro',
      ),
    );
  });
});
