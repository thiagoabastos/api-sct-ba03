import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { AvaliacaoMotorista } from '@prisma/client';
import { CreateControleQualidadeDto } from './create-controle-qualidade.dto';

describe('CreateControleQualidadeDto - Campo educacao', () => {
  async function validateDto(payload: Record<string, unknown>) {
    const instance = plainToInstance(CreateControleQualidadeDto, payload);
    return validate(instance);
  }

  it('deve aceitar payload com educacao null', async () => {
    const errors = await validateDto({
      organizarCarroId: 1,
      educacao: null,
    });

    const educacaoErrors = errors.filter((e) => e.property === 'educacao');
    expect(educacaoErrors).toHaveLength(0);
  });

  it('deve aceitar payload omitindo o campo educacao', async () => {
    const errors = await validateDto({
      organizarCarroId: 1,
    });

    const educacaoErrors = errors.filter((e) => e.property === 'educacao');
    expect(educacaoErrors).toHaveLength(0);
  });

  it('deve aceitar payload com valor válido de AvaliacaoMotorista', async () => {
    const errors = await validateDto({
      organizarCarroId: 1,
      educacao: AvaliacaoMotorista.EXCELENTE,
    });

    const educacaoErrors = errors.filter((e) => e.property === 'educacao');
    expect(educacaoErrors).toHaveLength(0);
  });

  it('deve rejeitar valor de enum inválido para educacao', async () => {
    const errors = await validateDto({
      organizarCarroId: 1,
      educacao: 'INVALIDO',
    });

    const educacaoErrors = errors.filter((e) => e.property === 'educacao');
    expect(educacaoErrors).toHaveLength(1);
    expect(educacaoErrors[0].constraints?.isEnum).toBe(
      'Educação do motorista inválida',
    );
  });
});
