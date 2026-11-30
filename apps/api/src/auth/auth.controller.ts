import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { AuthService, RespostaDeAutenticacao } from './auth.service.js';
import { EntrarDto } from './dto/entrar.dto.js';
import { RegistrarDto } from './dto/registrar.dto.js';

// Contrato: docs/contrato-api.md, POST /auth/register e POST /auth/login.
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register')
  registrar(@Body() dados: RegistrarDto): Promise<RespostaDeAutenticacao> {
    return this.auth.registrar(dados);
  }

  // Login nao cria nada, entao devolve 200 e nao o 201 padrao do @Post.
  // ThrottlerGuard: limite de tentativas contra forca bruta (auth/politica.ts). O 429 que ele
  // lanca vira TENTATIVAS_EXCEDIDAS no FiltroDeErros.
  @Post('login')
  @HttpCode(200)
  @UseGuards(ThrottlerGuard)
  entrar(@Body() dados: EntrarDto): Promise<RespostaDeAutenticacao> {
    return this.auth.entrar(dados);
  }
}
