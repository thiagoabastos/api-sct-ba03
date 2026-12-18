import * as http from 'http';
import * as url from 'url';
import * as fs from 'fs';
import * as path from 'path';
import * as readline from 'readline';
import { exec } from 'child_process';
import { google } from 'googleapis';

const PORT = 3333;
const REDIRECT_URI = `http://localhost:${PORT}/oauth2callback`;
const ENV_PATH = path.resolve(process.cwd(), '.env');

function readEnvVar(key: string): string {
  if (!fs.existsSync(ENV_PATH)) return '';
  const content = fs.readFileSync(ENV_PATH, 'utf-8');
  const match = content.match(new RegExp(`^${key}=(.*)$`, 'm'));
  if (match) {
    return match[1].trim().replace(/^["']|["']$/g, '');
  }
  return '';
}

function updateEnvVar(key: string, value: string): void {
  if (!fs.existsSync(ENV_PATH)) {
    fs.writeFileSync(ENV_PATH, `${key}="${value}"\n`);
    return;
  }

  let content = fs.readFileSync(ENV_PATH, 'utf-8');
  const regex = new RegExp(`^${key}=.*$`, 'm');

  if (regex.test(content)) {
    content = content.replace(regex, `${key}="${value}"`);
  } else {
    content = content.trimEnd() + `\n${key}="${value}"\n`;
  }

  fs.writeFileSync(ENV_PATH, content);
}

function askQuestion(query: string): Promise<string> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) =>
    rl.question(query, (ans) => {
      rl.close();
      resolve(ans.trim());
    }),
  );
}

async function main() {
  console.log('\n======================================================');
  console.log('   Google Drive OAuth 2.0 - Gerador de Refresh Token');
  console.log('======================================================\n');

  let clientId = readEnvVar('GOOGLE_DRIVE_CLIENT_ID');
  let clientSecret = readEnvVar('GOOGLE_DRIVE_CLIENT_SECRET');

  if (!clientId) {
    clientId = await askQuestion('Informe o GOOGLE_DRIVE_CLIENT_ID: ');
    if (clientId) updateEnvVar('GOOGLE_DRIVE_CLIENT_ID', clientId);
  } else {
    console.log(`✓ Usando GOOGLE_DRIVE_CLIENT_ID do .env: ${clientId.substring(0, 15)}...`);
  }

  if (!clientSecret) {
    clientSecret = await askQuestion('Informe o GOOGLE_DRIVE_CLIENT_SECRET: ');
    if (clientSecret) updateEnvVar('GOOGLE_DRIVE_CLIENT_SECRET', clientSecret);
  } else {
    console.log(`✓ Usando GOOGLE_DRIVE_CLIENT_SECRET do .env: ${clientSecret.substring(0, 6)}...`);
  }

  if (!clientId || !clientSecret) {
    console.error('\n❌ Erro: Client ID e Client Secret são obrigatórios.');
    process.exit(1);
  }

  const oauth2Client = new google.auth.OAuth2(clientId, clientSecret, REDIRECT_URI);

  const authUrl = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: ['https://www.googleapis.com/auth/drive'],
    prompt: 'consent', // Força retorno do refresh_token mesmo se já autorizado
  });

  const server = http.createServer(async (req, res) => {
    try {
      const parsedUrl = url.parse(req.url || '', true);

      if (parsedUrl.pathname === '/oauth2callback') {
        const code = parsedUrl.query.code as string;
        const error = parsedUrl.query.error as string;

        if (error) {
          res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(`<h2>❌ Autorização cancelada ou recusada: ${error}</h2>`);
          console.error(`\n❌ Erro recebido da autorização: ${error}`);
          server.close();
          process.exit(1);
          return;
        }

        if (!code) {
          res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end('<h2>❌ Código de autorização não encontrado na URL.</h2>');
          return;
        }

        console.log('\n⏳ Trocando o código de autorização pelo Refresh Token...');
        const { tokens } = await oauth2Client.getToken(code);

        if (!tokens.refresh_token) {
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(`
            <div style="font-family: sans-serif; padding: 24px;">
              <h2>⚠️ Token obtido, mas sem Refresh Token</h2>
              <p>O Google não retornou um refresh token porque este app já foi autorizado anteriormente sem desvincular.</p>
              <p>Por favor, acesse <a href="https://myaccount.google.com/permissions" target="_blank">Permissões da Conta Google</a>, remova o acesso do app e rode o comando novamente.</p>
            </div>
          `);
          console.warn('\n⚠️ O Google não retornou um refresh token. Remova a permissão em https://myaccount.google.com/permissions e execute novamente.');
          server.close();
          process.exit(0);
          return;
        }

        // Atualiza no .env
        updateEnvVar('GOOGLE_DRIVE_REFRESH_TOKEN', tokens.refresh_token);

        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(`
          <div style="font-family: sans-serif; max-width: 600px; margin: 40px auto; padding: 24px; border: 1px solid #10b981; border-radius: 8px; background: #f0fdf4;">
            <h2 style="color: #047857; margin-top: 0;">✅ Autenticação concluída com sucesso!</h2>
            <p>O <strong>Refresh Token permanente</strong> foi gravado automaticamente no seu arquivo <code>.env</code>.</p>
            <p>A API do backend agora usará a sua conta pessoal para realizar os uploads diretamente na pasta do Google Drive com sua cota de 15 GB.</p>
            <p style="color: #6b7280; font-size: 14px;">Você já pode fechar esta janela do navegador.</p>
          </div>
        `);

        console.log('\n🎉 SUCESSO! Refresh Token permanente obtido e gravado no .env:');
        console.log(`GOOGLE_DRIVE_REFRESH_TOKEN="${tokens.refresh_token}"\n`);
        console.log('O backend já está pronto para realizar uploads no Google Drive!\n');

        setTimeout(() => {
          server.close();
          process.exit(0);
        }, 1500);
      }
    } catch (err: any) {
      console.error('\n❌ Erro ao processar token:', err.message);
      res.writeHead(500, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`<h2>❌ Erro ao obter tokens: ${err.message}</h2>`);
      server.close();
      process.exit(1);
    }
  });

  server.listen(PORT, () => {
    console.log(`\nServidor local aguardando autorização em http://localhost:${PORT}/oauth2callback\n`);
    console.log('👉 Abra o seguinte link no navegador para autorizar o acesso à pasta:\n');
    console.log(authUrl);
    console.log('\n------------------------------------------------------');

    // Tenta abrir o navegador automaticamente no macOS
    exec(`open "${authUrl}"`, (err) => {
      // Se não abrir automaticamente, o link já está exibido no terminal
    });
  });
}

main().catch((err) => {
  console.error('Erro na execução do script:', err);
  process.exit(1);
});
