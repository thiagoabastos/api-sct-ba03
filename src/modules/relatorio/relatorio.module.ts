import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { RelatorioController } from './relatorio.controller';
import { RelatorioService } from './relatorio.service';

@Module({
  controllers: [RelatorioController],
  providers: [RelatorioService, PrismaService],
  exports: [RelatorioService],
})
export class RelatorioModule {}
