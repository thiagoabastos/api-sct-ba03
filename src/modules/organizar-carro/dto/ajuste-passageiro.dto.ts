import { PartialType } from '@nestjs/mapped-types';
import { IsInt, IsNotEmpty, Min } from 'class-validator';

export class AjustePassageiroItemDto {
  @IsNotEmpty({ message: 'congregacaoId é obrigatório' })
  @IsInt({ message: 'congregacaoId deve ser um número inteiro' })
  congregacaoId: number;

  @IsNotEmpty({ message: 'quantidadePessoas é obrigatória' })
  @IsInt({ message: 'quantidadePessoas deve ser um número inteiro' })
  @Min(1, { message: 'quantidadePessoas deve ser no mínimo 1' })
  quantidadePessoas: number;
}

export class UpdateAjustePassageiroDto extends PartialType(
  AjustePassageiroItemDto,
) {}
