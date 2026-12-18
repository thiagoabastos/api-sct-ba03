import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { UpdatePerfilDto } from './update-perfil.dto';

describe('UpdatePerfilDto', () => {
  async function validateDto(payload: Record<string, unknown>) {
    const instance = plainToInstance(UpdatePerfilDto, payload);
    return validate(instance, {
      whitelist: true,
      forbidNonWhitelisted: true,
    });
  }

  it('deve aceitar atualização com nome, email e celular válidos', async () => {
    const errors = await validateDto({
      nome: 'João Silva',
      email: 'joao@sct.com',
      celular: '71999998888',
    });

    expect(errors).toHaveLength(0);
  });

  it('deve aceitar atualização parcial apenas com nome', async () => {
    const errors = await validateDto({
      nome: 'João Silva',
    });

    expect(errors).toHaveLength(0);
  });

  it('deve rejeitar e-mail inválido', async () => {
    const errors = await validateDto({
      email: 'email-invalido',
    });

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('email');
  });

  it('deve rejeitar campos não permitidos como tipoUsuarioId e congregacaoId', async () => {
    const errors = await validateDto({
      nome: 'João Silva',
      tipoUsuarioId: 1,
      congregacaoId: 2,
    });

    const properties = errors.map((e) => e.property);
    expect(properties).toContain('tipoUsuarioId');
    expect(properties).toContain('congregacaoId');
  });
});
