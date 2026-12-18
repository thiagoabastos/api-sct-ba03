import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Congregacao } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateCongregacaoDto } from './dto/create-congregacao.dto';
import { UpdateCongregacaoDto } from './dto/update-congregacao.dto';
import { CongregacaoFiltros } from './interfaces/congregacao-filtros.interface';

@Injectable()
export class CongregacaoService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateCongregacaoDto): Promise<Congregacao> {
    const existe = await this.prisma.congregacao.findUnique({
      where: { nome: dto.nome },
    });

    if (existe) {
      throw new ConflictException(`Congregação "${dto.nome}" já existe`);
    }

    if (dto.complexoId) {
      const complexoExiste = await this.prisma.complexo.findUnique({
        where: { id: dto.complexoId },
      });

      if (!complexoExiste) {
        throw new NotFoundException(
          `Complexo #${dto.complexoId} não encontrado`,
        );
      }
    }

    return this.prisma.congregacao.create({
      data: {
        nome: dto.nome,
        complexoId: dto.complexoId,
      },
      include: {
        complexo: {
          select: { id: true, nome: true },
        },
        apanhas: true,
      },
    });
  }

  async findAll(filtros: CongregacaoFiltros = {}) {
    const { nome, complexoId, page = 1, limit = 999 } = filtros;
    const skip = (page - 1) * limit;

    const where: {
      nome?: { contains: string; mode: 'insensitive' };
      complexoId?: number;
    } = {};

    if (nome) {
      where.nome = { contains: nome, mode: 'insensitive' };
    }

    if (complexoId) {
      where.complexoId = complexoId;
    }

    const [data, total] = await this.prisma.$transaction([
      this.prisma.congregacao.findMany({
        where,
        include: {
          complexo: {
            select: { id: true, nome: true },
          },
          apanhas: true,
        },
        orderBy: { nome: 'asc' },
        skip,
        take: limit,
      }),
      this.prisma.congregacao.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number): Promise<Congregacao> {
    const congregacao = await this.prisma.congregacao.findUnique({
      where: { id },
      include: {
        complexo: {
          select: { id: true, nome: true },
        },
        apanhas: true,
        _count: {
          select: {
            pessoas: true,
            usuarios: true,
          },
        },
      },
    });

    if (!congregacao) {
      throw new NotFoundException(`Congregação #${id} não encontrada`);
    }

    return congregacao;
  }

  async update(id: number, dto: UpdateCongregacaoDto): Promise<Congregacao> {
    await this.findOne(id);

    if (dto.nome) {
      const existe = await this.prisma.congregacao.findFirst({
        where: { nome: dto.nome, NOT: { id } },
      });

      if (existe) {
        throw new ConflictException(`Congregação "${dto.nome}" já existe`);
      }
    }

    if (dto.complexoId !== undefined && dto.complexoId !== null) {
      const complexoExiste = await this.prisma.complexo.findUnique({
        where: { id: dto.complexoId },
      });

      if (!complexoExiste) {
        throw new NotFoundException(
          `Complexo #${dto.complexoId} não encontrado`,
        );
      }
    }

    return this.prisma.congregacao.update({
      where: { id },
      data: {
        ...(dto.nome !== undefined ? { nome: dto.nome } : {}),
        ...(dto.complexoId !== undefined ? { complexoId: dto.complexoId } : {}),
      },
      include: {
        complexo: {
          select: { id: true, nome: true },
        },
        apanhas: true,
      },
    });
  }

  async remove(id: number): Promise<void> {
    await this.findOne(id);

    await this.prisma.congregacao.delete({ where: { id } });
  }
}
