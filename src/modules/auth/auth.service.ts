import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { LoginDto } from './dto/login.dto';
import { EnviarSenhaEmailDto } from './dto/enviar-senha-email.dto';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private mailService: MailService,
  ) {}

  async enviarSenhaEmail(dto: EnviarSenhaEmailDto) {
    const mensagemPadrao = {
      error: '',
      message:
        'Se o e-mail informado estiver cadastrado, uma senha de 6 dígitos foi enviada.',
    };

    const emailNormalizado = dto.email.trim().toLowerCase();
    const usuario = await this.prisma.usuario.findUnique({
      where: { email: emailNormalizado },
    });

    // Por questão de segurança, sempre retorna mensagem de sucesso mesmo se o e-mail não existir
    if (!usuario) {
      mensagemPadrao.error = 'Erro no banco de dados'; // Aviso falso só para identificação
      return mensagemPadrao;
    }

    // Gera código numérico aleatório de 6 dígitos (100000 a 999999)
    const codigoNumerico = crypto.randomInt(100000, 1000000).toString();

    // Criptografa o código de 6 dígitos com bcrypt
    const SALT_ROUNDS = 10;
    const senhaHash = await bcrypt.hash(codigoNumerico, SALT_ROUNDS);

    // Atualiza a senha e a data de criação (para controle de expiração de 15 minutos)
    await this.prisma.usuario.update({
      where: { id: usuario.id },
      data: {
        senha: senhaHash,
        senhaCreate: new Date(),
      },
    });

    // Envia o e-mail com o código de 6 dígitos
    const resultadoEnvio = await this.mailService.enviarCodigoAcesso(
      usuario.email,
      codigoNumerico,
      usuario.nome,
    );

    if (!resultadoEnvio.enviado) {
      mensagemPadrao.error =
        resultadoEnvio.erro ??
        'Erro ao enviar o e-mail com o código de acesso.';
    }

    return mensagemPadrao;
  }

  private async buscarUsuarioComPermissoes(where: { id: number } | { email: string }) {
    return this.prisma.usuario.findUnique({
      where,
      include: {
        tipoUsuario: {
          include: {
            permissoes: {
              include: { permissao: true },
            },
          },
        },
        congregacao: true,
      },
    });
  }

  private gerarRespostaAutenticacao(
    usuario: NonNullable<
      Awaited<ReturnType<AuthService['buscarUsuarioComPermissoes']>>
    >,
  ) {
    const permissoes = usuario.tipoUsuario.permissoes.map(
      (p) => p.permissao.nome,
    );

    const payload = {
      sub: usuario.id,
      email: usuario.email,
      tipoUsuarioId: usuario.tipoUsuarioId,
      permissoes,
    };

    const token = this.jwtService.sign(payload);

    // Retorna token + dados do usuário (sem a senha e sem permissoes aninhadas)
    const { senha, tipoUsuario, ...dadosUsuario } = usuario;
    const { permissoes: _, ...tipoUsuarioSemPermissoes } = tipoUsuario;

    return {
      access_token: token,
      expiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
      usuario: {
        ...dadosUsuario,
        tipoUsuario: tipoUsuarioSemPermissoes,
      },
      permissoes,
    };
  }

  async login(dto: LoginDto) {
    const emailNormalizado = dto.email.trim().toLowerCase();
    const usuario = await this.buscarUsuarioComPermissoes({
      email: emailNormalizado,
    });

    if (!usuario || !usuario.senha) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    // Validação de expiração da senha temporária (15 minutos)
    if (usuario.senhaCreate) {
      const diferencaMs = Date.now() - new Date(usuario.senhaCreate).getTime();
      const limite15MinMs = 15 * 60 * 1000;
      if (diferencaMs > limite15MinMs) {
        throw new UnauthorizedException(
          'Código de acesso expirado. Solicite um novo código por e-mail.',
        );
      }
    }

    const senhaValida = await bcrypt.compare(dto.senha, usuario.senha);
    if (!senhaValida) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    return this.gerarRespostaAutenticacao(usuario);
  }

  async refresh(userId: number) {
    const usuario = await this.buscarUsuarioComPermissoes({ id: userId });

    if (!usuario) {
      throw new UnauthorizedException('Usuário não encontrado');
    }

    return this.gerarRespostaAutenticacao(usuario);
  }

  async me(userId: number) {
    const usuario = await this.buscarUsuarioComPermissoes({ id: userId });

    if (!usuario) {
      throw new UnauthorizedException('Usuário não encontrado');
    }

    const { access_token, usuario: dadosUsuario, permissoes } =
      this.gerarRespostaAutenticacao(usuario);

    return {
      ...dadosUsuario,
      permissoes,
      access_token,
    };
  }
}
