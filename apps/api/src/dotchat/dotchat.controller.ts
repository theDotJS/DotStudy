import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ArrayMaxSize, IsArray, IsIn, IsOptional, IsString, Length, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { AuthGuard, UsuarioAtual, type UsuarioDoToken } from '../auth/auth.guard.js';
import { DotchatService } from './dotchat.service.js';

class CriarTrilhaDto {
  @IsString()
  @Length(2, 120)
  materia: string;

  @IsString()
  @Length(5, 500)
  dificuldade: string;
}

class MensagemAnteriorDto {
  @IsIn(['usuario', 'dot'])
  papel: 'usuario' | 'dot';

  @IsString()
  @Length(1, 4000)
  texto: string;
}

class ConversarDto {
  @IsString()
  @Length(1, 1000)
  mensagem: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(8)
  @ValidateNested({ each: true })
  @Type(() => MensagemAnteriorDto)
  historico?: MensagemAnteriorDto[];
}

@Controller('me/dotchat')
@UseGuards(AuthGuard)
export class DotchatController {
  constructor(private readonly dotchat: DotchatService) {}
  @Get()
  consultar(@UsuarioAtual() usuario: UsuarioDoToken) { return this.dotchat.consultar(usuario.id); }
  @Post('mensagens')
  conversar(@UsuarioAtual() usuario: UsuarioDoToken, @Body() dados: ConversarDto) {
    return this.dotchat.conversar(usuario.id, dados.mensagem, dados.historico ?? []);
  }
  @Post()
  criar(@UsuarioAtual() usuario: UsuarioDoToken, @Body() dados: CriarTrilhaDto) {
    return this.dotchat.criar(usuario.id, dados.materia, dados.dificuldade);
  }
}
