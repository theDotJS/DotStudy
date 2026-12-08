import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { AuthGuard, UsuarioAtual, type UsuarioDoToken } from './auth.guard.js';
import { AuthService } from './auth.service.js';
import { AtualizarPerfilDto } from './dto/atualizar-perfil.dto.js';

@Controller('me/profile')
@UseGuards(AuthGuard)
export class PerfilController {
  constructor(private readonly auth: AuthService) {}

  @Get()
  consultar(@UsuarioAtual() usuario: UsuarioDoToken) {
    return this.auth.consultarPerfil(usuario.id);
  }

  @Patch()
  atualizar(@UsuarioAtual() usuario: UsuarioDoToken, @Body() dados: AtualizarPerfilDto) {
    return this.auth.atualizarPerfil(usuario.id, dados.nome);
  }
}
