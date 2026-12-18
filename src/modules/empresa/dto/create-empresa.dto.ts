import {
  IsEmail,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
  IsNotEmpty,
  IsNumber,
  Min,
} from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateEmpresaDto {
  @IsNotEmpty({ message: 'Nome é obrigatório' })
  @IsString({ message: 'Nome deve ser uma string' })
  @MinLength(2, { message: 'Nome deve ter no mínimo 2 caracteres' })
  @MaxLength(30, { message: 'Nome deve ter no máximo 30 caracteres' })
  nome: string;

  @IsNotEmpty({ message: 'Telefone é obrigatório' })
  @IsString({ message: 'Telefone deve ser uma string' })
  @MinLength(8, { message: 'Telefone deve ter no mínimo 8 caracteres' })
  @MaxLength(15, { message: 'Telefone deve ter no máximo 15 caracteres' })
  @Matches(/^[\d\s()\-+]+$/, { message: 'Telefone inválido' })
  telefone: string;

  @IsOptional()
  @IsEmail({}, { message: 'E-mail inválido' })
  @MaxLength(100, { message: 'E-mail deve ter no máximo 100 caracteres' })
  email?: string;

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
  valorOnibus?: number;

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
  valorPassagem?: number;

  @IsOptional()
  @IsString({ message: 'Transferência bancária deve ser uma string' })
  @MaxLength(500, {
    message: 'Transferência bancária deve ter no máximo 500 caracteres',
  })
  transferenciaBancaria?: string;
}
