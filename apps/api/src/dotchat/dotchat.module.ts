import { Module } from '@nestjs/common';
import { DotchatController } from './dotchat.controller.js';
import { DotchatService } from './dotchat.service.js';

@Module({ controllers: [DotchatController], providers: [DotchatService] })
export class DotchatModule {}
