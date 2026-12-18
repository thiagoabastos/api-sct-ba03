import { Module } from '@nestjs/common';
import { DocumentoService } from './documento.service';
import { DocumentoController } from './documento.controller';
import { PrismaService } from '../../prisma/prisma.service';
import { DriveModule } from '../drive/drive.module';

@Module({
  imports: [DriveModule],
  controllers: [DocumentoController],
  providers: [DocumentoService, PrismaService],
  exports: [DocumentoService, PrismaService],
})
export class DocumentoModule {}
