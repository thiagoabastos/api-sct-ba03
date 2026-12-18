import { PipeTransform, Injectable, BadRequestException } from '@nestjs/common';

export interface FileValidationOptions {
  maxSizeBytes?: number;
  allowedMimeTypes?: string[];
  disallowedMimeTypes?: string[];
  isOptional?: boolean;
}

const DEFAULT_DISALLOWED_MIME_TYPES = [
  'application/x-msdownload', // .exe, .dll
  'application/x-dosexec',
  'application/x-sh', // .sh
  'application/x-bat', // .bat
  'application/x-msdos-program',
];

@Injectable()
export class FileValidationPipe implements PipeTransform<
  Express.Multer.File,
  Express.Multer.File
> {
  private readonly maxSizeBytes: number;
  private readonly allowedMimeTypes?: string[];
  private readonly disallowedMimeTypes: string[];
  private readonly isOptional: boolean;

  constructor(options?: FileValidationOptions) {
    const envMaxMb = process.env.GOOGLE_DRIVE_MAX_FILE_SIZE_MB
      ? Number(process.env.GOOGLE_DRIVE_MAX_FILE_SIZE_MB)
      : null;

    const defaultMaxBytes =
      envMaxMb && !isNaN(envMaxMb) && envMaxMb > 0
        ? Math.floor(envMaxMb * 1000 * 1000)
        : Math.floor(4.3 * 1000 * 1000); // 4.3 MB padrão (compatível com limite de 4.5 MB da Vercel)

    this.maxSizeBytes = options?.maxSizeBytes ?? defaultMaxBytes;
    this.allowedMimeTypes = options?.allowedMimeTypes;
    this.disallowedMimeTypes =
      options?.disallowedMimeTypes ?? DEFAULT_DISALLOWED_MIME_TYPES;
    this.isOptional = options?.isOptional ?? false;
  }

  transform(file: Express.Multer.File): Express.Multer.File {
    if (!file) {
      if (this.isOptional) {
        return file;
      }
      throw new BadRequestException(
        'Nenhum arquivo foi enviado no campo "file".',
      );
    }

    if (file.size > this.maxSizeBytes) {
      const maxMb = Number((this.maxSizeBytes / (1000 * 1000)).toFixed(2));
      throw new BadRequestException(
        `O arquivo excede o tamanho máximo permitido de ${maxMb}MB. Tamanho recebido: ${(file.size / (1000 * 1000)).toFixed(2)}MB.`,
      );
    }

    // Bloqueia tipos executáveis perigosos
    if (this.disallowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException(
        `Tipo de arquivo não permitido por motivos de segurança: ${file.mimetype}`,
      );
    }

    // Se houver lista explícita de tipos permitidos, validar
    if (this.allowedMimeTypes && this.allowedMimeTypes.length > 0) {
      const isAllowed = this.allowedMimeTypes.some((allowed) =>
        allowed.endsWith('/*')
          ? file.mimetype.startsWith(allowed.replace('/*', ''))
          : file.mimetype === allowed,
      );

      if (!isAllowed) {
        throw new BadRequestException(
          `Tipo de arquivo não permitido: ${file.mimetype}. Tipos aceitos: ${this.allowedMimeTypes.join(', ')}`,
        );
      }
    }

    return file;
  }
}
