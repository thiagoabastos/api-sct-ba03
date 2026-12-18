import {
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Length,
  Matches,
  Min,
  IsNotEmpty,
} from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateEventoDto {
  @IsNotEmpty({ message: 'eventoTipoId não pode ser vazio' })
  @IsInt({ message: 'eventoTipoId deve ser um número inteiro' })
  eventoTipoId: number;

  @IsOptional()
  @IsInt({ message: 'auditorioId deve ser um número inteiro' })
  auditorioId?: number;

  @IsNotEmpty({ message: 'Ano não pode ser vazio' })
  @IsString({ message: 'Ano deve ser uma string' })
  @Length(4, 4, { message: 'Ano deve ter exatamente 4 caracteres' })
  @Matches(/^\d{4}$/, { message: 'Ano deve conter apenas dígitos (ex: 2025)' })
  ano: string;

  @IsOptional()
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
    { message: 'Valor deve ser um número válido (ex: 30, 30.5 ou 30.55)' },
  )
  @Min(0, { message: 'Valor não pode ser negativo' })
  valor?: number;

  @IsOptional()
  @IsDateString(
    {},
    { message: 'Data do evento inválida (use formato ISO: YYYY-MM-DD)' },
  )
  dataEvento?: string;

  @IsOptional()
  @IsDateString({}, { message: 'Data limite de nome inválida' })
  dataLimiteNome?: string;

  @IsOptional()
  @IsDateString({}, { message: 'Data limite de pagamento inválida' })
  dataLimitePagamento?: string;

  @IsOptional()
  @IsDateString({}, { message: 'Data limite de depósito inválida' })
  dataLimiteDeposito?: string;

  @IsOptional()
  @IsString({ message: 'Horário de saída do ônibus deve ser uma string' })
  @Matches(/^\d{2}:\d{2}$/, {
    message: 'Horário de saída do ônibus deve estar no formato HH:MM',
  })
  horarioSaidaOnibus?: string;

  @IsOptional()
  @IsArray({ message: 'congregacoesIds deve ser um array' })
  @ArrayMinSize(1, { message: 'Informe ao menos uma congregação' })
  @IsInt({
    each: true,
    message: 'Cada congregacaoId deve ser um número inteiro',
  })
  congregacoesIds?: number[];
}
