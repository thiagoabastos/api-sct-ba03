import * as path from 'path';
import * as fs from 'fs';
import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: nodemailer.Transporter | null = null;
  private readonly resendApiKey: string | undefined;

  private cleanEnv(value?: string): string | undefined {
    const trimmed = value?.trim();
    if (!trimmed) return undefined;
    return trimmed.replace(/^["']|["']$/g, '');
  }

  constructor() {
    this.resendApiKey = this.cleanEnv(process.env.RESEND_API_KEY);

    const host = this.cleanEnv(process.env.SMTP_HOST);
    const port = Number(this.cleanEnv(process.env.SMTP_PORT) ?? 587);
    const user = this.cleanEnv(process.env.SMTP_USER);
    const pass = this.cleanEnv(process.env.SMTP_PASS);
    const secureEnv = this.cleanEnv(process.env.SMTP_SECURE)?.toLowerCase();
    const secure = port === 465 ? true : secureEnv === 'true';

    if (this.resendApiKey) {
      this.logger.log('Serviço de e-mail configurado via API HTTP (Resend)');
    }

    if (host && user && pass) {
      this.transporter = nodemailer.createTransport({
        host,
        port,
        secure,
        requireTLS: port === 587,
        pool: false,
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 15000,
        auth: { user, pass },
      });
      this.logger.log(
        `Serviço de e-mail configurado via SMTP (${host}:${port}, secure=${secure})`,
      );
    } else if (!this.resendApiKey) {
      this.logger.warn(
        'SMTP não configurado no .env. Os e-mails serão exibidos no console do servidor para desenvolvimento.',
      );
    }
  }

  private async sendViaResend(payload: {
    from: string;
    to: string;
    subject: string;
    html: string;
    attachments?: Array<{ filename: string; content: string; contentId?: string }>;
  }): Promise<void> {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: payload.from,
        to: [payload.to],
        subject: payload.subject,
        html: payload.html,
        attachments: payload.attachments?.length ? payload.attachments : undefined,
      }),
    });

    if (!response.ok) {
      const body = await response.text();
      throw new Error(`Resend API (${response.status}): ${body}`);
    }
  }

  async enviarCodigoAcesso(
    destinatario: string,
    codigo: string,
    nomeUsuario?: string,
  ): Promise<{ enviado: boolean; erro?: string }> {
    const assunto = 'SCT BA-03 - Seu código de acesso';

    if (!this.resendApiKey && !this.transporter) {
      if (process.env.VERCEL === '1' || process.env.NODE_ENV === 'production') {
        const erroConfig =
          'Serviço de e-mail (SMTP ou RESEND_API_KEY) não configurado nas variáveis de ambiente.';
        this.logger.error(erroConfig);
        return { enviado: false, erro: erroConfig };
      }

      this.logger.log(`
============================================================
📧 [E-MAIL DE ACESSO - SIMULAÇÃO EM DESENVOLVIMENTO]
Para: ${destinatario} (${nomeUsuario ?? 'Usuário'})
Assunto: ${assunto}
Código de Acesso: [ ${codigo} ]
Validade: 15 minutos (Expira em: ${new Date(Date.now() + 15 * 60 * 1000).toLocaleTimeString('pt-BR')})
============================================================
`);
      return { enviado: true };
    }

    try {
      const remetente =
        this.cleanEnv(process.env.MAIL_FROM) ??
        'SCT BA-03 <nao-responda@sctcircuito.com.br>';

      const candidatePaths = [
        path.resolve(__dirname, '../../assets/logo-sct-ba03.png'),
        path.resolve(process.cwd(), 'dist/assets/logo-sct-ba03.png'),
        path.resolve(process.cwd(), 'src/assets/logo-sct-ba03.png'),
      ];
      const logoPath = candidatePaths.find((p) => fs.existsSync(p));
      const hasLogo = Boolean(logoPath);

      const html = `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f1f5f9; margin: 0; padding: 28px 16px; color: #1e293b; }
    .card { max-width: 480px; margin: 0 auto; background: #ffffff; border-radius: 16px; padding: 36px 28px; box-shadow: 0 8px 24px rgba(15, 23, 42, 0.08); text-align: center; border: 1px solid #e2e8f0; }
    .logo-container { margin-bottom: 20px; display: inline-block; }
    .logo-img { width: 76px; height: 76px; object-fit: contain; border-radius: 14px; background: #ffffff; padding: 4px; box-shadow: 0 4px 12px rgba(0,0,0,0.06); border: 1px solid #e2e8f0; }
    .brand-title { font-size: 20px; font-weight: 800; color: #0284c7; margin: 8px 0 2px 0; letter-spacing: 0.5px; }
    .brand-subtitle { font-size: 12px; color: #64748b; font-weight: 500; margin-bottom: 20px; }
    h2 { font-size: 22px; font-weight: 700; color: #0f172a; margin: 0 0 12px 0; }
    p { font-size: 15px; color: #475569; line-height: 1.55; margin: 8px 0; }
    .code-box { background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%); border: 2px dashed #0284c7; border-radius: 12px; padding: 18px; font-size: 36px; font-weight: 800; letter-spacing: 8px; color: #0369a1; margin: 24px 0; }
    .warning-badge { display: inline-block; background-color: #fef2f2; border: 1px solid #fee2e2; border-radius: 8px; padding: 6px 14px; color: #b91c1c; font-size: 13px; font-weight: 600; margin-top: 8px; }
    .footer { font-size: 12px; color: #94a3b8; margin-top: 32px; border-top: 1px solid #f1f5f9; padding-top: 18px; line-height: 1.5; }
  </style>
</head>
<body>
  <div class="card">
    <div class="logo-container">
      ${hasLogo ? '<img src="cid:logo-sct-ba03" alt="SCT BA-03" class="logo-img" />' : ''}
      <div class="brand-title">SCT BA-03</div>
      <div class="brand-subtitle">Sistema de Controle de Transporte</div>
    </div>
    <h2>Código de Acesso</h2>
    <p>Olá${nomeUsuario ? `, <strong>${nomeUsuario}</strong>` : ''}!</p>
    <p>Use o código numérico abaixo para autenticar seu acesso ao sistema:</p>
    <div class="code-box">${codigo}</div>
    <p class="warning">⏱️ Este código é válido por apenas <strong>15 minutos</strong>.</p>
    <p style="font-size: 13px; color: #64748b;">Se você não solicitou este acesso, ignore esta mensagem.</p>
    <div class="footer">Sistema de Caravanas e Transporte — SCT BA-03</div>
  </div>
</body>
</html>
`;

      if (this.resendApiKey) {
        const resendHtml = hasLogo
          ? html.replace(
              '<img src="cid:logo-sct-ba03" alt="SCT BA-03" class="logo-img" />',
              '',
            )
          : html;
        await this.sendViaResend({
          from: remetente,
          to: destinatario,
          subject: assunto,
          html: resendHtml,
        });
      } else if (this.transporter) {
        await this.transporter.sendMail({
          from: remetente,
          to: destinatario,
          subject: assunto,
          html,
          attachments: logoPath
            ? [
                {
                  filename: 'logo-sct-ba03.png',
                  path: logoPath,
                  cid: 'logo-sct-ba03',
                },
              ]
            : [],
        });
      }

      this.logger.log(
        `E-mail com código enviado com sucesso para ${destinatario}`,
      );
      return { enviado: true };
    } catch (error) {
      const mensagemErro =
        error instanceof Error ? error.message : String(error);
      this.logger.error(
        `Falha ao enviar e-mail para ${destinatario}: ${mensagemErro}`,
        error instanceof Error ? error.stack : undefined,
      );
      return { enviado: false, erro: mensagemErro };
    }
  }

  async enviarMensagemSuporte(
    remetenteEmail: string,
    mensagem: string,
    imagemUrl?: string,
  ): Promise<boolean> {
    const destinatario =
      process.env.MAIL_DEVELOPER ?? 'desenvolvedor@sctcircuito.com.br';
    const assunto = `[SCT BA-03] Relato de usuário: ${remetenteEmail}`;

    if (!this.resendApiKey && !this.transporter) {
      this.logger.log(`
============================================================
💬 [MENSAGEM DE SUPORTE/SUGESTÃO RECEBIDA]
De: ${remetenteEmail}
Para: ${destinatario}
Mensagem: ${mensagem}
Imagem Anexa: ${imagemUrl ?? 'Nenhuma'}
============================================================
`);
      return true;
    }

    try {
      const remetente =
        this.cleanEnv(process.env.MAIL_FROM) ??
        'SCT BA-03 <nao-responda@sctcircuito.com.br>';
      const html = `
                    <h3>Novo Relato ou Sugestão de Usuário</h3>
                    <p><strong>Enviado por:</strong> ${remetenteEmail}</p>
                    <p><strong>Mensagem:</strong></p>
                    <blockquote style="background:#f1f5f9;padding:12px;border-left:4px solid #3b82f6;">${mensagem}</blockquote>
                    ${imagemUrl ? `<p><strong>Imagem / Anexo:</strong> <a href="${imagemUrl}" target="_blank">${imagemUrl}</a></p>` : ''}
                `;

      if (this.resendApiKey) {
        await this.sendViaResend({
          from: remetente,
          to: destinatario,
          subject: assunto,
          html,
        });
      } else if (this.transporter) {
        await this.transporter.sendMail({
          from: remetente,
          to: destinatario,
          subject: assunto,
          html,
        });
      }
      return true;
    } catch (error) {
      this.logger.error(`Erro ao enviar mensagem de suporte: ${error.message}`);
      return false;
    }
  }

  async enviarEmailRelatoSugestao(dados: {
    emailAdmin: string;
    mensagem: string;
    usuario: {
      nome: string;
      congregacao: string;
      tipoUsuario: string;
      celular: string;
      email: string;
    };
    arquivo?: Express.Multer.File;
  }): Promise<boolean> {
    const assunto = 'Sugestão ou relatar erro';
    const destinatario = dados.emailAdmin;

    if (!this.transporter) {
      this.logger.log(`
============================================================
📬 [SUGESTÃO OU RELATAR ERRO - DESENVOLVIMENTO]
Para: ${destinatario}
Assunto: ${assunto}
Usuário: ${dados.usuario.nome} (${dados.usuario.email})
Congregação: ${dados.usuario.congregacao}
Tipo de Usuário: ${dados.usuario.tipoUsuario}
Celular: ${dados.usuario.celular}
Mensagem: ${dados.mensagem}
Arquivo Anexo: ${dados.arquivo ? `${dados.arquivo.originalname} (${dados.arquivo.size} bytes)` : 'Nenhum'}
============================================================
`);
      return true;
    }

    try {
      const remetente =
        this.cleanEnv(process.env.MAIL_FROM) ??
        'SCT BA-03 <nao-responda@sctcircuito.com.br>';

      const html = `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f8fafc; margin: 0; padding: 24px; color: #1e293b; }
    .card { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; padding: 28px; box-shadow: 0 4px 16px rgba(0,0,0,0.06); border: 1px solid #e2e8f0; }
    .header { border-bottom: 2px solid #0284c7; padding-bottom: 16px; margin-bottom: 20px; }
    .header h2 { margin: 0; color: #0f172a; font-size: 20px; }
    .header span { font-size: 13px; color: #64748b; }
    .section-title { font-size: 14px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: #0284c7; margin-bottom: 12px; }
    .user-info-table { width: 100%; border-collapse: collapse; margin-bottom: 24px; font-size: 14px; }
    .user-info-table td { padding: 8px 12px; border-bottom: 1px solid #f1f5f9; }
    .user-info-table td.label { font-weight: 600; color: #475569; width: 140px; background-color: #f8fafc; }
    .user-info-table td.value { color: #0f172a; }
    .message-box { background: #f8fafc; border-left: 4px solid #0284c7; padding: 16px; border-radius: 0 8px 8px 0; margin-bottom: 20px; font-size: 15px; line-height: 1.6; color: #334155; white-space: pre-wrap; }
    .attachment-badge { display: inline-block; background: #e0f2fe; color: #0369a1; padding: 6px 12px; border-radius: 6px; font-size: 13px; font-weight: 600; }
    .footer { font-size: 12px; color: #94a3b8; text-align: center; margin-top: 24px; border-top: 1px solid #f1f5f9; padding-top: 16px; }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <h2>Sugestão ou Relatar Erro</h2>
      <span>Enviado através do sistema SCT BA-03</span>
    </div>

    <div class="section-title">Dados do Usuário</div>
    <table class="user-info-table">
      <tr>
        <td class="label">Nome:</td>
        <td class="value">${dados.usuario.nome}</td>
      </tr>
      <tr>
        <td class="label">Congregação:</td>
        <td class="value">${dados.usuario.congregacao}</td>
      </tr>
      <tr>
        <td class="label">Tipo de Usuário:</td>
        <td class="value">${dados.usuario.tipoUsuario}</td>
      </tr>
      <tr>
        <td class="label">Celular:</td>
        <td class="value">${dados.usuario.celular}</td>
      </tr>
      <tr>
        <td class="label">E-mail:</td>
        <td class="value"><a href="mailto:${dados.usuario.email}">${dados.usuario.email}</a></td>
      </tr>
    </table>

    <div class="section-title">Mensagem</div>
    <div class="message-box">${dados.mensagem}</div>

    ${
      dados.arquivo
        ? `
    <div style="margin-top: 16px;">
      <span class="attachment-badge">📎 Anexo: ${dados.arquivo.originalname}</span>
    </div>`
        : ''
    }

    <div class="footer">
      Sistema de Caravanas e Transporte — SCT BA-03
    </div>
  </div>
</body>
</html>
`;

      const attachments = dados.arquivo
        ? [
            {
              filename: dados.arquivo.originalname,
              content: dados.arquivo.buffer,
              contentType: dados.arquivo.mimetype,
            },
          ]
        : [];

      if (this.resendApiKey) {
        await this.sendViaResend({
          from: remetente,
          to: destinatario,
          subject: assunto,
          html,
          attachments: dados.arquivo
            ? [
                {
                  filename: dados.arquivo.originalname,
                  content: dados.arquivo.buffer.toString('base64'),
                },
              ]
            : undefined,
        });
      } else if (this.transporter) {
        await this.transporter.sendMail({
          from: remetente,
          to: destinatario,
          subject: assunto,
          html,
          attachments,
        });
      }

      this.logger.log(
        `E-mail de sugestão/relato enviado com sucesso para ${destinatario}`,
      );
      return true;
    } catch (error) {
      this.logger.error(
        `Erro ao enviar e-mail de sugestão/relato: ${error.message}`,
        error.stack,
      );
      return false;
    }
  }
}
