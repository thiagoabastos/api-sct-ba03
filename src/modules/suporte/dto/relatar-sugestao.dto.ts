import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class RelatarSugestaoDto {
  @IsNotEmpty({ message: 'A mensagem é obrigatória' })
  @IsString({ message: 'A mensagem deve ser um texto' })
  @MaxLength(1500, { message: 'A mensagem deve ter no máximo 1500 caracteres' })
  mensagem: string;
}
