import { IsEmail, IsInt, IsOptional, Min } from 'class-validator';

export class UpdateConfiguracaoGeralDto {
  @IsOptional()
  @IsEmail({}, { message: 'E-mail do suporte inválido' })
  emailAdmin?: string;

  @IsOptional()
  @IsInt({ message: 'Idade mínima deve ser um número inteiro' })
  @Min(0, { message: 'Idade mínima não pode ser negativa' })
  idadeMinimaCobranca?: number;
}
