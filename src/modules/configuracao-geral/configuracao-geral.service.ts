import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { UpdateConfiguracaoGeralDto } from './dto/update-configuracao-geral.dto';

@Injectable()
export class ConfiguracaoGeralService {
  constructor(private readonly prisma: PrismaService) {}

  async get(): Promise<{
    id: number;
    emailAdmin: string;
    idadeMinimaCobranca: number;
  }> {
    let config = await this.prisma.informacaoGeral.findFirst();
    if (!config) {
      config = await this.prisma.informacaoGeral.create({
        data: {
          emailAdmin: 'ticobtj@gmail.com',
          idadeMinimaCobranca: 5,
        },
      });
    }
    return config;
  }

  async update(dto: UpdateConfiguracaoGeralDto) {
    const config = await this.get();
    return this.prisma.informacaoGeral.update({
      where: { id: config.id },
      data: dto,
    });
  }
}
