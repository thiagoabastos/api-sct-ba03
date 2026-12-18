import { PickType } from '@nestjs/mapped-types';
import { UpdateUsuarioDto } from './update-usuario.dto';

export class UpdatePerfilDto extends PickType(UpdateUsuarioDto, [
  'nome',
  'email',
  'celular',
] as const) {}
