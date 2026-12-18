import { PartialType } from '@nestjs/mapped-types';
import { CreateComplexoDto } from './create-complexo.dto';

export class UpdateComplexoDto extends PartialType(CreateComplexoDto) {}
