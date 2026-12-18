import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { MailModule } from '../mail/mail.module';
import { EmailRelatarSugestaoController } from './email-relatar-sugestao.controller';
import { SuporteController } from './suporte.controller';
import { SuporteService } from './suporte.service';

@Module({
  imports: [MailModule],
  controllers: [SuporteController, EmailRelatarSugestaoController],
  providers: [SuporteService, PrismaService],
  exports: [SuporteService],
})
export class SuporteModule {}
