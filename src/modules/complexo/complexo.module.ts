import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ComplexoController } from './complexo.controller';
import { ComplexoService } from './complexo.service';

@Module({
  controllers: [ComplexoController],
  providers: [ComplexoService, PrismaService],
  exports: [ComplexoService],
})
export class ComplexoModule {}
