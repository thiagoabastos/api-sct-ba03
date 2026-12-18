import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Complexo } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateComplexoDto } from './dto/create-complexo.dto';
import { UpdateComplexoDto } from './dto/update-complexo.dto';
import { ComplexoFiltros } from './interfaces/complexo-filtros.interface';

@Injectable()
export class ComplexoService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateComplexoDto): Promise<Complexo> {
    const existe = await this.prisma.complexo.findUnique({
      where: { nome: dto.nome },
    });

    if (existe) {
      throw new ConflictException(`Complexo "${dto.nome}" já existe`);
    }

    return this.prisma.complexo.create({
      data: { nome: dto.nome },
    });
  }

  async findAll(filtros: ComplexoFiltros = {}) {
    const { nome, page = 1, limit = 999 } = filtros;
    const skip = (page - 1) * limit;

    const where = nome
      ? { nome: { contains: nome, mode: 'insensitive' as const } }
      : {};

    const [data, total] = await this.prisma.$transaction([
      this.prisma.complexo.findMany({
        where,
        include: {
          _count: {
            select: { congregacoes: true },
          },
        },
        orderBy: { nome: 'asc' },
        skip,
        take: limit,
      }),
      this.prisma.complexo.count({ where }),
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

  async findOne(id: number) {
    const complexo = await this.prisma.complexo.findUnique({
      where: { id },
      include: {
        congregacoes: {
          select: { id: true, nome: true },
          orderBy: { nome: 'asc' },
        },
        _count: {
          select: {
            congregacoes: true,
          },
        },
      },
    });

    if (!complexo) {
      throw new NotFoundException(`Complexo #${id} não encontrado`);
    }

    return complexo;
  }

  async update(id: number, dto: UpdateComplexoDto): Promise<Complexo> {
    await this.findOne(id);

    if (dto.nome) {
      const conflito = await this.prisma.complexo.findUnique({
        where: { nome: dto.nome },
      });

      if (conflito && conflito.id !== id) {
        throw new ConflictException(`Complexo "${dto.nome}" já existe`);
      }
    }

    return this.prisma.complexo.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: number): Promise<void> {
    await this.findOne(id);

    await this.prisma.complexo.delete({
      where: { id },
    });
  }
}
