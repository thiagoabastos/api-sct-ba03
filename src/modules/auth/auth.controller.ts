import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Request,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { EnviarSenhaEmailDto } from './dto/enviar-senha-email.dto';
import { Public } from '../../common/decorators/public.decorator';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Public()
  @Post('enviar-senha-email')
  @HttpCode(HttpStatus.OK)
  enviarSenhaEmail(@Body() dto: EnviarSenhaEmailDto) {
    return this.authService.enviarSenhaEmail(dto);
  }

  @Public()
  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  refresh(@Request() req: any) {
    return this.authService.refresh(req.user.id);
  }

  @Get('me')
  me(@Request() req: any) {
    return this.authService.me(req.user.id);
  }
}
