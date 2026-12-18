import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { NomeArranjoCongregacaoService } from './nome-arranjo-congregacao.service';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateNomeArranjoCongregacaoDto } from './dto/create-nome-arranjo-congregacao.dto';

describe('NomeArranjoCongregacaoService', () => {
  let service: NomeArranjoCongregacaoService;
  let prisma: {
    arranjoCongregacao: { findUnique: jest.Mock };
    pessoa: { findUnique: jest.Mock };
    nomeArranjoCongregacao: {
      findFirst: jest.Mock;
      create: jest.Mock;
    };
  };

  const mockDto: CreateNomeArranjoCongregacaoDto = {
    arranjoCongregacaoId: 1,
    pessoaId: 10,
    menorIdade: false,
    sexta: true,
    sabado: true,
    domingo: true,
  };

  beforeEach(async () => {
    prisma = {
      arranjoCongregacao: {
        findUnique: jest.fn().mockResolvedValue({ id: 1 }),
      },
      pessoa: {
        findUnique: jest.fn().mockResolvedValue({ id: 10, nome: 'Teste' }),
      },
      nomeArranjoCongregacao: {
        findFirst: jest.fn(),
        create: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NomeArranjoCongregacaoService,
        {
          provide: PrismaService,
          useValue: prisma,
        },
      ],
    }).compile();

    service = module.get<NomeArranjoCongregacaoService>(
      NomeArranjoCongregacaoService,
    );
  });

  it('deve lançar ConflictException se findFirst detectar pessoa duplicada no arranjo', async () => {
    prisma.nomeArranjoCongregacao.findFirst.mockResolvedValue({
      id: 99,
      arranjoCongregacaoId: 1,
      pessoaId: 10,
    });

    await expect(service.create(mockDto)).rejects.toThrow(
      new ConflictException('Pessoa já está cadastrada neste arranjo'),
    );
    expect(prisma.nomeArranjoCongregacao.create).not.toHaveBeenCalled();
  });

  it('deve lançar ConflictException se Prisma disparar P2002 (violação de chave única no banco)', async () => {
    prisma.nomeArranjoCongregacao.findFirst.mockResolvedValue(null);

    const prismaUniqueError = new Prisma.PrismaClientKnownRequestError(
      'Unique constraint failed on the fields: (`arranjo_congregacao_id`,`pessoa_id`)',
      {
        code: 'P2002',
        clientVersion: '6.19.3',
      },
    );

    prisma.nomeArranjoCongregacao.create.mockRejectedValue(prismaUniqueError);

    await expect(service.create(mockDto)).rejects.toThrow(
      new ConflictException('Pessoa já está cadastrada neste arranjo'),
    );
  });

  it('deve criar com sucesso se a pessoa ainda não estiver cadastrada no arranjo', async () => {
    prisma.nomeArranjoCongregacao.findFirst.mockResolvedValue(null);
    const mockCreated = {
      id: 1,
      arranjoCongregacaoId: 1,
      pessoaId: 10,
      menorIdade: false,
    };
    prisma.nomeArranjoCongregacao.create.mockResolvedValue(mockCreated);

    const result = await service.create(mockDto);
    expect(result).toEqual(mockCreated);
    expect(prisma.nomeArranjoCongregacao.create).toHaveBeenCalledTimes(1);
  });
});
