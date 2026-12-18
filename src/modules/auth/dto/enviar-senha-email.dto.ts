import { IsEmail, IsNotEmpty } from 'class-validator';

export class EnviarSenhaEmailDto {
  @IsEmail({}, { message: 'Email inválido.' })
  @IsNotEmpty({ message: 'Email não informado.' })
  email: string;
}
