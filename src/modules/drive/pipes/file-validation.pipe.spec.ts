import { BadRequestException } from '@nestjs/common';
import { FileValidationPipe } from './file-validation.pipe';

describe('FileValidationPipe - limite de 4.3 MB (Vercel)', () => {
  const originalEnv = process.env.GOOGLE_DRIVE_MAX_FILE_SIZE_MB;

  beforeEach(() => {
    delete process.env.GOOGLE_DRIVE_MAX_FILE_SIZE_MB;
  });

  afterAll(() => {
    if (originalEnv !== undefined) {
      process.env.GOOGLE_DRIVE_MAX_FILE_SIZE_MB = originalEnv;
    } else {
      delete process.env.GOOGLE_DRIVE_MAX_FILE_SIZE_MB;
    }
  });

  const makeFile = (size: number, mimetype = 'application/pdf') =>
    ({
      originalname: 'teste.pdf',
      mimetype,
      size,
      buffer: Buffer.alloc(0),
    }) as Express.Multer.File;

  it('deve aceitar arquivo até 4.3 MB (4.300.000 bytes)', () => {
    const pipe = new FileValidationPipe();
    const file = makeFile(4_300_000);

    expect(pipe.transform(file)).toBe(file);
  });

  it('deve rejeitar arquivo acima de 4.3 MB com mensagem exibindo 4.3MB', () => {
    const pipe = new FileValidationPipe();
    const file = makeFile(4_300_001);

    expect(() => pipe.transform(file)).toThrow(BadRequestException);
    expect(() => pipe.transform(file)).toThrow(
      /tamanho máximo permitido de 4\.3MB/,
    );
  });
});
