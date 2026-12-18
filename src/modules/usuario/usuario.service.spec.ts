import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { UsuarioService } from './usuario.service';
import { PrismaService } from '../../prisma/prisma.service';
import { UsuarioLogado } from './interfaces/usuario-filtros.interface';

describe('UsuarioService - findCapitaes', () => {
  let service: UsuarioService;
  let prisma: {
    $transaction: jest.Mock;
    congregacao: { findUnique: jest.Mock };
    usuario: { findMany: jest.Mock; count: jest.Mock };
  };

  const mockCapitaes = [
    {
      id: 1,
      nome: 'Capitão Carlos',
      email: 'carlos@sct.com',
      celular: '11999999999',
      senhaCreate: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
      congregacao: { id: 1, nome: 'Congregação Central' },
      tipoUsuario: { id: 4, nome: 'Capitão', descricao: 'Responsável' },
    },
  ];

  beforeEach(async () => {
    prisma = {
      $transaction: jest.fn(),
      congregacao: {
        findUnique: jest.fn(),
      },
      usuario: {
        findMany: jest.fn(),
        count: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsuarioService,
        {
          provide: PrismaService,
          useValue: prisma,
        },
      ],
    }).compile();

    service = module.get<UsuarioService>(UsuarioService);
  });

  it('deve retornar todos os capitães no formato { data, meta } quando congregacaoId não for informado', async () => {
    prisma.$transaction.mockResolvedValue([mockCapitaes, 1]);

    const result = await service.findCapitaes();

    expect(result).toEqual({
      data: mockCapitaes,
      meta: {
        total: 1,
        page: 1,
        limit: 20,
        totalPages: 1,
      },
    });
    expect(prisma.congregacao.findUnique).not.toHaveBeenCalled();
    expect(prisma.$transaction).toHaveBeenCalled();
  });

  it('deve validar congregação e retornar { data, meta } quando congregacaoId for informado como número', async () => {
    prisma.congregacao.findUnique.mockResolvedValue({ id: 1, nome: 'Central' });
    prisma.$transaction.mockResolvedValue([mockCapitaes, 1]);

    const result = await service.findCapitaes(1);

    expect(result).toEqual({
      data: mockCapitaes,
      meta: {
        total: 1,
        page: 1,
        limit: 20,
        totalPages: 1,
      },
    });
    expect(prisma.congregacao.findUnique).toHaveBeenCalledWith({
      where: { id: 1 },
    });
  });

  it('deve aceitar objeto com filtros de paginação e busca por nome', async () => {
    prisma.congregacao.findUnique.mockResolvedValue({ id: 2, nome: 'Norte' });
    prisma.$transaction.mockResolvedValue([mockCapitaes, 5]);

    const result = await service.findCapitaes({
      congregacaoId: 2,
      nome: 'Carlos',
      page: 2,
      limit: 2,
    });

    expect(result).toEqual({
      data: mockCapitaes,
      meta: {
        total: 5,
        page: 2,
        limit: 2,
        totalPages: 3,
      },
    });
  });

  it('deve lançar NotFoundException quando congregacaoId não existir', async () => {
    prisma.congregacao.findUnique.mockResolvedValue(null);

    await expect(service.findCapitaes(999)).rejects.toThrow(
      new NotFoundException('Congregação #999 não encontrada'),
    );
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });
});

describe('UsuarioService - updatePerfil', () => {
  let service: UsuarioService;
  let prisma: {
    usuario: {
      findUnique: jest.Mock;
      findFirst: jest.Mock;
      update: jest.Mock;
    };
  };

  const usuarioLogado: UsuarioLogado = {
    id: 10,
    email: 'antigo@sct.com',
    tipoUsuarioId: 4,
    permissoes: [],
  };

  const mockUsuarioAtual = {
    id: 10,
    nome: 'Usuário Antigo',
    email: 'antigo@sct.com',
    celular: '71988887777',
    senhaCreate: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
    congregacao: { id: 1, nome: 'Central' },
    tipoUsuario: { id: 4, nome: 'Capitão', descricao: 'Responsável' },
  };

  beforeEach(async () => {
    prisma = {
      usuario: {
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        update: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsuarioService,
        {
          provide: PrismaService,
          useValue: prisma,
        },
      ],
    }).compile();

    service = module.get<UsuarioService>(UsuarioService);
  });

  it('deve atualizar nome, email normalizado e celular do usuário do token', async () => {
    prisma.usuario.findUnique.mockResolvedValue(mockUsuarioAtual);
    prisma.usuario.findFirst.mockResolvedValue(null);
    const updated = {
      ...mockUsuarioAtual,
      nome: 'Novo Nome',
      email: 'novo@sct.com',
      celular: '71999990000',
    };
    prisma.usuario.update.mockResolvedValue(updated);

    const result = await service.updatePerfil(usuarioLogado, {
      nome: 'Novo Nome',
      email: '  NOVO@SCT.COM ',
      celular: '71999990000',
    });

    expect(result).toEqual(updated);
    expect(prisma.usuario.findFirst).toHaveBeenCalledWith({
      where: { email: 'novo@sct.com', NOT: { id: 10 } },
    });
    expect(prisma.usuario.update).toHaveBeenCalledWith({
      where: { id: 10 },
      data: {
        nome: 'Novo Nome',
        email: 'novo@sct.com',
        celular: '71999990000',
      },
      select: expect.any(Object),
    });
  });

  it('deve lançar ConflictException quando o novo e-mail já estiver em uso por outro usuário', async () => {
    prisma.usuario.findUnique.mockResolvedValue(mockUsuarioAtual);
    prisma.usuario.findFirst.mockResolvedValue({ id: 99, email: 'usado@sct.com' });

    await expect(
      service.updatePerfil(usuarioLogado, { email: 'usado@sct.com' }),
    ).rejects.toThrow(
      new ConflictException('E-mail "usado@sct.com" já está em uso'),
    );
    expect(prisma.usuario.update).not.toHaveBeenCalled();
  });

  it('deve lançar NotFoundException quando o usuário do token não existir', async () => {
    prisma.usuario.findUnique.mockResolvedValue(null);

    await expect(
      service.updatePerfil(usuarioLogado, { nome: 'Novo Nome' }),
    ).rejects.toThrow(new NotFoundException('Usuário #10 não encontrado'));
    expect(prisma.usuario.update).not.toHaveBeenCalled();
  });
});
