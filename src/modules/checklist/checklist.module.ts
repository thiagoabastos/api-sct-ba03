import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ChecklistController } from './checklist.controller';
import { ChecklistService } from './checklist.service';

@Module({
  controllers: [ChecklistController],
  providers: [ChecklistService, PrismaService],
  exports: [ChecklistService],
})
export class ChecklistModule {}
