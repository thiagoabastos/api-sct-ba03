import {
  IsString,
  MaxLength,
  MinLength,
  IsNotEmpty,
  IsOptional,
  IsInt,
} from 'class-validator';

export class CreateCongregacaoDto {
  @IsNotEmpty({ message: 'Nome é obrigatório' })
  @IsString({ message: 'Nome deve ser uma string' })
  @MinLength(2, { message: 'Nome deve ter no mínimo 2 caracteres' })
  @MaxLength(50, { message: 'Nome deve ter no máximo 50 caracteres' })
  nome: string;

  @IsOptional()
  @IsInt({ message: 'complexoId deve ser um número inteiro' })
  complexoId?: number;
}
