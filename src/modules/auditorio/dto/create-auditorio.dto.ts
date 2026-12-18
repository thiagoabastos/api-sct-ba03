import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateAuditorioDto {
  @IsNotEmpty({ message: 'Nome não pode ser vazio' })
  @IsString({ message: 'Nome deve ser uma string' })
  @MinLength(3, { message: 'Nome deve ter no mínimo 3 caractere' })
  @MaxLength(50, { message: 'Nome deve ter no máximo 50 caracteres' })
  nome: string;

  @IsString({ message: 'Fuso horário deve ser uma string' })
  @MaxLength(6, { message: 'Fuso horário deve ter no máximo 6 caracteres' })
  fusoHorario: string;
}
