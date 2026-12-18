import { IsInt, IsNotEmpty, IsNumber, IsPositive } from 'class-validator';
import { Transform } from 'class-transformer';

export class CreatePagamentoArranjoCongregacaoDto {
  @IsNotEmpty({ message: 'arranjoCongregacaoId é obrigatório' })
  @IsInt({ message: 'arranjoCongregacaoId deve ser um número inteiro' })
  arranjoCongregacaoId: number;

  @IsNotEmpty({ message: 'Valor é obrigatório' })
  @Transform(({ value }: { value: unknown }) => {
    if (value === '' || value === undefined) return undefined;
    if (value === null) return null;
    if (typeof value === 'string') {
      const parsed = value.replace(',', '.');
      const num = Number(parsed);
      return isNaN(num) ? value : num;
    }
    if (typeof value === 'number') {
      return value;
    }
    const num = Number(value);
    return isNaN(num) ? value : num;
  })
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Valor deve ser um número válido (ex: 150, 150.5 ou 150.00)' },
  )
  @IsPositive({ message: 'Valor do pagamento deve ser maior que zero' })
  valor: number;

  @IsNotEmpty({ message: 'formaPagamentoId é obrigatório' })
  @IsInt({ message: 'formaPagamentoId deve ser um número inteiro' })
  formaPagamentoId: number;
}
