import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class EnviarSugestaoDto {
  @IsString({ message: 'A mensagem deve ser um texto' })
  @IsNotEmpty({ message: 'A mensagem não pode estar vazia' })
  mensagem: string;

  @IsOptional()
  @IsString({ message: 'A URL da imagem deve ser um texto' })
  imagemUrl?: string;
}
