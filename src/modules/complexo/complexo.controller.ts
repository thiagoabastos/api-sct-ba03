import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { Permissao } from '../../common/decorators/permissao.decorator';
import { ComplexoService } from './complexo.service';
import { CreateComplexoDto } from './dto/create-complexo.dto';
import { UpdateComplexoDto } from './dto/update-complexo.dto';

@Controller('complexos')
export class ComplexoController {
  constructor(private readonly complexoService: ComplexoService) {}

  @Post()
  @Permissao('complexo_criar')
  create(@Body() dto: CreateComplexoDto) {
    return this.complexoService.create(dto);
  }

  @Get()
  @Permissao('complexo_ver')
  findAll(
    @Query('nome') nome?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.complexoService.findAll({
      nome,
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
    });
  }

  @Get(':id')
  @Permissao('complexo_ver')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.complexoService.findOne(id);
  }

  @Patch(':id')
  @Permissao('complexo_editar')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateComplexoDto,
  ) {
    return this.complexoService.update(id, dto);
  }

  @Delete(':id')
  @Permissao('complexo_excluir')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.complexoService.remove(id);
  }
}
