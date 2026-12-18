import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseIntPipe,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Permissao } from '../../common/decorators/permissao.decorator';
import { DocumentoService } from './documento.service';
import { CreateDocumentoDto } from './dto/create-documento.dto';
import { UpdateDocumentoDto } from './dto/update-documento.dto';
import { FileValidationPipe } from '../drive/pipes/file-validation.pipe';

@Controller('documento')
export class DocumentoController {
  constructor(private readonly documentoService: DocumentoService) {}

  @Post()
  @Permissao('documento_criar')
  @UseInterceptors(FileInterceptor('file'))
  create(
    @Body() createDocumentoDto: CreateDocumentoDto,
    @UploadedFile(new FileValidationPipe({ isOptional: true }))
    file?: Express.Multer.File,
  ) {
    return this.documentoService.create(createDocumentoDto, file);
  }

  @Get()
  @Permissao('documento_ver')
  findAll(
    @Query('nome') nome?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.documentoService.findAll({
      nome,
      page: page ? +page : 1,
      limit: limit ? +limit : 20,
    });
  }

  @Get(':id')
  @Permissao('documento_ver')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.documentoService.findOne(id);
  }

  @Patch(':id')
  @Permissao('documento_editar', 'documento_criar')
  @UseInterceptors(FileInterceptor('file'))
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDocumentoDto: UpdateDocumentoDto,
    @UploadedFile(new FileValidationPipe({ isOptional: true }))
    file?: Express.Multer.File,
  ) {
    return this.documentoService.update(id, updateDocumentoDto, file);
  }

  @Delete(':id')
  @Permissao('documento_excluir')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.documentoService.remove(id);
  }
}
