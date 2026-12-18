import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Query,
} from '@nestjs/common';
import { Permissao } from '../../common/decorators/permissao.decorator';
import { ChecklistService } from './checklist.service';
import { MarcarChecklistDto } from './dto/marcar-checklist.dto';

@Controller('checklist')
export class ChecklistController {
  constructor(private readonly checklistService: ChecklistService) {}

  @Get(':eventoId/:carro')
  @Permissao('checklist_ver')
  getListaChamada(
    @Param('eventoId', ParseIntPipe) eventoId: number,
    @Param('carro') carro: string,
    @Query('dia') dia?: string,
  ) {
    return this.checklistService.getListaChamada(eventoId, carro, dia);
  }

  @Patch('marcar')
  @Permissao('checklist_marcar')
  marcarPresenca(@Body() dto: MarcarChecklistDto) {
    return this.checklistService.marcarPresenca(dto);
  }
}
