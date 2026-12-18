import { Provider, Logger } from '@nestjs/common';
import { google, drive_v3 } from 'googleapis';
import * as fs from 'fs';
import * as path from 'path';
import { GOOGLE_DRIVE_CLIENT } from './drive.constants';

const logger = new Logger('GoogleDriveProvider');

export const GoogleDriveProvider: Provider = {
  provide: GOOGLE_DRIVE_CLIENT,
  useFactory: (): drive_v3.Drive => {
    // 1. Prioridade: OAuth 2.0 com Refresh Token (Cota pessoal de 15 GB / M2M autônomo)
    if (
      process.env.GOOGLE_DRIVE_CLIENT_ID &&
      process.env.GOOGLE_DRIVE_CLIENT_SECRET &&
      process.env.GOOGLE_DRIVE_REFRESH_TOKEN
    ) {
      logger.log(
        'Carregando autenticação OAuth 2.0 (Refresh Token M2M) para o Google Drive',
      );
      const oauth2Client = new google.auth.OAuth2(
        process.env.GOOGLE_DRIVE_CLIENT_ID,
        process.env.GOOGLE_DRIVE_CLIENT_SECRET,
      );
      oauth2Client.setCredentials({
        refresh_token: process.env.GOOGLE_DRIVE_REFRESH_TOKEN,
      });
      return google.drive({ version: 'v3', auth: oauth2Client });
    }

    // 2. Fallback: Service Account via credentials.json
    const configuredPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
    const resolvedPath = configuredPath
      ? path.isAbsolute(configuredPath)
        ? configuredPath
        : path.resolve(process.cwd(), configuredPath)
      : path.resolve(process.cwd(), 'credentials.json');

    const scopes = ['https://www.googleapis.com/auth/drive'];

    if (fs.existsSync(resolvedPath)) {
      logger.log(
        `Carregando credenciais do Google Drive a partir de Service Account: ${resolvedPath}`,
      );
      const auth = new google.auth.GoogleAuth({
        keyFile: resolvedPath,
        scopes,
      });
      return google.drive({ version: 'v3', auth });
    }

    // 3. Fallback: Service Account via variáveis de ambiente
    if (
      process.env.GOOGLE_DRIVE_CLIENT_EMAIL &&
      process.env.GOOGLE_DRIVE_PRIVATE_KEY
    ) {
      logger.log(
        'Carregando credenciais do Google Drive a partir de variáveis de ambiente de Service Account',
      );
      const auth = new google.auth.JWT({
        email: process.env.GOOGLE_DRIVE_CLIENT_EMAIL,
        key: process.env.GOOGLE_DRIVE_PRIVATE_KEY.replace(/\\n/g, '\n'),
        scopes,
      });
      return google.drive({ version: 'v3', auth });
    }

    logger.warn(
      'Nenhuma credencial configurada para o Google Drive (OAuth 2.0 ou Service Account).',
    );
    throw new Error(
      'Credenciais do Google Drive não configuradas. Configure GOOGLE_DRIVE_CLIENT_ID, GOOGLE_DRIVE_CLIENT_SECRET e GOOGLE_DRIVE_REFRESH_TOKEN no .env.',
    );
  },
};
