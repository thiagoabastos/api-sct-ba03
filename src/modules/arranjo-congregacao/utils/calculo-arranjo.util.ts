import { TipoEvento } from '@prisma/client';

export interface NomeParaCalculo {
  menorIdade: boolean;
  sexta: boolean;
  sabado: boolean;
  domingo: boolean;
}

/**
 * Calcula a quantidade de passageiros pagantes (excluindo menores de idade)
 * e o valor total devido considerando os dias de participação em congressos.
 */
export function calcularResumoCobrancaArranjo(
  nomes: NomeParaCalculo[],
  valorEvento: number,
  tipoEvento?: TipoEvento | string,
): { totalPessoas: number; totalDevido: number } {
  const pagantes = nomes.filter((n) => !n.menorIdade);
  const totalPessoas = pagantes.length;

  if (totalPessoas === 0 || valorEvento <= 0) {
    return { totalPessoas, totalDevido: 0 };
  }

  const isCongresso = tipoEvento === TipoEvento.congresso;

  const totalDevido = isCongresso
    ? pagantes.reduce((sum, nome) => {
        const dias =
          (nome.sexta ? 1 : 0) +
          (nome.sabado ? 1 : 0) +
          (nome.domingo ? 1 : 0);
        return sum + valorEvento * dias;
      }, 0)
    : valorEvento * totalPessoas;

  return { totalPessoas, totalDevido };
}
