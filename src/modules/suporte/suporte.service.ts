import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { EnviarSugestaoDto } from './dto/enviar-sugestao.dto';

@Injectable()
export class SuporteService {
  constructor(
    private readonly mailService: MailService,
    private readonly prisma: PrismaService,
  ) {}

  async enviarSugestao(usuarioEmail: string, dto: EnviarSugestaoDto) {
    await this.mailService.enviarMensagemSuporte(
      usuarioEmail,
      dto.mensagem,
      dto.imagemUrl,
    );

    return {
      success: true,
      message: 'Sua mensagem foi enviada com sucesso para a equipe de suporte.',
    };
  }

  async relatarSugestao(
    usuarioId: number,
    mensagem: string,
    arquivo?: Express.Multer.File,
  ) {
    const usuario = await this.prisma.usuario.findUnique({
      where: { id: usuarioId },
      include: {
        congregacao: { select: { nome: true } },
        tipoUsuario: { select: { nome: true } },
      },
    });

    if (!usuario) {
      throw new NotFoundException('Usuário logado não encontrado');
    }

    const config = await this.prisma.informacaoGeral.findFirst();
    const emailAdmin =
      config?.emailAdmin ||
      process.env.MAIL_DEVELOPER ||
      'admin@sctcircuito.com.br';

    await this.mailService.enviarEmailRelatoSugestao({
      emailAdmin,
      mensagem,
      usuario: {
        nome: usuario.nome,
        congregacao: usuario.congregacao?.nome ?? 'Não informada',
        tipoUsuario: usuario.tipoUsuario?.nome ?? 'Não informado',
        celular: usuario.celular ?? 'Não informado',
        email: usuario.email,
      },
      arquivo,
    });

    return {
      success: true,
      message: 'Sugestão ou relato de erro enviado com sucesso.',
    };
  }
}
