import { IsBoolean, IsIn, IsInt, IsOptional, IsString } from 'class-validator';

export class MarcarChecklistDto {
  @IsInt({ message: 'ID do passageiro no arranjo é obrigatório' })
  nomeArranjoId: number;

  @IsOptional()
  @IsBoolean({ message: 'Presença de ida deve ser booleano' })
  ida?: boolean;

  @IsOptional()
  @IsBoolean({ message: 'Presença de volta deve ser booleano' })
  volta?: boolean;

  @IsOptional()
  @IsIn(['sexta', 'sabado', 'domingo'], {
    message: 'Dia inválido. Use sexta, sabado ou domingo',
  })
  dia?: 'sexta' | 'sabado' | 'domingo';

  @IsOptional()
  @IsString({ message: 'Observação deve ser texto' })
  observacao?: string;
}
