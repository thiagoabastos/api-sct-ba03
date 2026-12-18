import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ConfiguracaoGeralController } from './configuracao-geral.controller';
import { ConfiguracaoGeralService } from './configuracao-geral.service';

@Module({
  controllers: [ConfiguracaoGeralController],
  providers: [ConfiguracaoGeralService, PrismaService],
  exports: [ConfiguracaoGeralService],
})
export class ConfiguracaoGeralModule {}
