import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { UsuarioController } from './usuario.controller';
import { UsuarioService } from './usuario.service';
import { HierarquiaUsuarioGuard } from './guards/hierarquia-usuario.guard';
import { PrismaService } from '../../prisma/prisma.service';

describe('UsuarioController - getCapitaes', () => {
  let controller: UsuarioController;
  let service: { findCapitaes: jest.Mock; updatePerfil: jest.Mock };

  beforeEach(async () => {
    service = {
      findCapitaes: jest.fn().mockResolvedValue({
        data: [],
        meta: { total: 0, page: 1, limit: 20, totalPages: 0 },
      }),
      updatePerfil: jest.fn().mockResolvedValue({ id: 10, nome: 'Atualizado' }),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsuarioController],
      providers: [
        {
          provide: UsuarioService,
          useValue: service,
        },
        {
          provide: HierarquiaUsuarioGuard,
          useValue: { canActivate: jest.fn().mockReturnValue(true) },
        },
        {
          provide: PrismaService,
          useValue: {},
        },
      ],
    }).compile();

    controller = module.get<UsuarioController>(UsuarioController);
  });

  it('deve chamar findCapitaes com filtros padrão quando query for vazia', async () => {
    await controller.getCapitaes();
    expect(service.findCapitaes).toHaveBeenCalledWith({
      congregacaoId: undefined,
      nome: undefined,
      page: undefined,
      limit: undefined,
    });
  });

  it('deve chamar findCapitaes com parâmetros parseados quando informados', async () => {
    await controller.getCapitaes('2', 'Carlos', '1', '10');
    expect(service.findCapitaes).toHaveBeenCalledWith({
      congregacaoId: 2,
      nome: 'Carlos',
      page: 1,
      limit: 10,
    });
  });

  it('deve lançar BadRequestException se congregacaoId não for número', () => {
    expect(() => controller.getCapitaes('invalido')).toThrow(
      new BadRequestException('congregacaoId deve ser um número'),
    );
    expect(service.findCapitaes).not.toHaveBeenCalled();
  });

  it('deve chamar updatePerfil com o usuário do token e o dto', async () => {
    const req = {
      user: {
        id: 10,
        email: 'user@sct.com',
        tipoUsuarioId: 4,
        permissoes: [],
      },
    } as any;
    const dto = { nome: 'Atualizado', celular: '71999990000' };

    const result = await controller.updatePerfil(req, dto);

    expect(service.updatePerfil).toHaveBeenCalledWith(req.user, dto);
    expect(result).toEqual({ id: 10, nome: 'Atualizado' });
  });
});
