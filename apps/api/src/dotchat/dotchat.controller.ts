import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { IsIn, IsString, Length } from 'class-validator';
import { AuthGuard, UsuarioAtual, type UsuarioDoToken } from '../auth/auth.guard.js';
import { DotchatService, MATERIAS } from './dotchat.service.js';

class CriarTrilhaDto {
  @IsIn(Object.keys(MATERIAS))
  materia: keyof typeof MATERIAS;

  @IsString()
  @Length(5, 500)
  dificuldade: string;
}

@Controller('me/dotchat')
@UseGuards(AuthGuard)
export class DotchatController {
  constructor(private readonly dotchat: DotchatService) {}
  @Get()
  consultar(@UsuarioAtual() usuario: UsuarioDoToken) { return this.dotchat.consultar(usuario.id); }
  @Post()
  criar(@UsuarioAtual() usuario: UsuarioDoToken, @Body() dados: CriarTrilhaDto) {
    return this.dotchat.criar(usuario.id, dados.materia, dados.dificuldade);
  }
}
