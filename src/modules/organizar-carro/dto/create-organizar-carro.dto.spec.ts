import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { AjusteCarro } from '@prisma/client';
import { CreateOrganizarCarroDto } from './create-organizar-carro.dto';

describe('CreateOrganizarCarroDto - empresaId e ajuste', () => {
  async function validateDto(payload: Record<string, unknown>) {
    const instance = plainToInstance(CreateOrganizarCarroDto, payload);
    return validate(instance);
  }

  const basePayload = {
    capitaoId: 1,
    eventoId: 2,
    congregacaoId: 3,
  };

  it('deve aceitar payload sem empresaId e ajuste (opcionais)', async () => {
    const errors = await validateDto(basePayload);
    expect(errors).toHaveLength(0);
  });

  it('deve aceitar empresaId e ajuste nulos', async () => {
    const errors = await validateDto({
      ...basePayload,
      empresaId: null,
      ajuste: null,
    });
    expect(errors).toHaveLength(0);
  });

  it('deve aceitar empresaId inteiro e ajuste pegar ou ira', async () => {
    const errorsPegar = await validateDto({
      ...basePayload,
      empresaId: 5,
      ajuste: AjusteCarro.pegar,
    });
    expect(errorsPegar).toHaveLength(0);

    const errorsIra = await validateDto({
      ...basePayload,
      empresaId: 5,
      ajuste: AjusteCarro.ira,
    });
    expect(errorsIra).toHaveLength(0);
  });

  it('deve rejeitar empresaId não inteiro e ajuste inválido', async () => {
    const errors = await validateDto({
      ...basePayload,
      empresaId: 'abc',
      ajuste: 'invalido',
    });

    const properties = errors.map((e) => e.property);
    expect(properties).toContain('empresaId');
    expect(properties).toContain('ajuste');
  });

  it('deve aceitar ajustesPassageiros válidos', async () => {
    const errors = await validateDto({
      ...basePayload,
      ajustesPassageiros: [
        { congregacaoId: 3, quantidadePessoas: 5 },
        { congregacaoId: 4, quantidadePessoas: 10 },
      ],
    });
    expect(errors).toHaveLength(0);
  });

  it('deve rejeitar ajustesPassageiros com quantidadePessoas menor que 1 ou congregacaoId ausente', async () => {
    const errors = await validateDto({
      ...basePayload,
      ajustesPassageiros: [{ quantidadePessoas: 0 }],
    });

    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].property).toBe('ajustesPassageiros');
  });
});
