import { afterEach, describe, expect, it, vi } from 'vitest';
import { DotchatService } from './dotchat.service.js';
import type { PrismaService } from '../prisma/prisma.service.js';
import type { ConfigService } from '@nestjs/config';

describe('conversa de estudos', () => {
  afterEach(() => vi.unstubAllGlobals());

  function setup(reserva: Array<{ mensagens: number }> = [{ mensagens: 1 }]) {
    const query = vi.fn().mockResolvedValue(reserva);
    const service = new DotchatService({ $queryRaw: query } as unknown as PrismaService, { get: () => 'chave-teste' } as unknown as ConfigService);
    return { service, query };
  }

  it('reserva antes de chamar o provedor e envia contexto como dado, com escopo educacional', async () => {
    const { service, query } = setup([{ mensagens: 4 }]);
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ status: 'completed', output: [{ content: [{ type: 'output_text', text: 'Use a fórmula.' }] }] })));
    vi.stubGlobal('fetch', fetchMock);
    const historico = [{ papel: 'usuario' as const, texto: 'O que é uma equação?' }];
    expect(await service.conversar('u1', ' Como resolver? ', historico)).toEqual({ resposta: 'Use a fórmula.', restantes: 6 });
    expect(query).toHaveBeenCalledTimes(1);
    const body = JSON.parse(String(fetchMock.mock.calls[0][1].body));
    expect(JSON.parse(body.input)).toEqual({ historico, mensagem: 'Como resolver?' });
    expect(body.instructions).toContain('somente a dúvidas de aprendizagem');
    expect(body.store).toBe(false);
    expect(body.tools).toBeUndefined();
  });

  it('recusa o limite antes de chamar o provedor', async () => {
    const { service } = setup([]);
    const fetchMock = vi.fn(); vi.stubGlobal('fetch', fetchMock);
    await expect(service.conversar('u1', 'Explique frações', [])).rejects.toMatchObject({ codigo: 'LIMITE_CHAT' });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('rejeita dados sensíveis antes da reserva', async () => {
    const { service, query } = setup();
    await expect(service.conversar('u1', 'meu email é exemplo@exemplo.com', [])).rejects.toMatchObject({ codigo: 'DADOS_NAO_PERMITIDOS' });
    expect(query).not.toHaveBeenCalled();
  });

  it('informa falha do provedor após reservar a tentativa', async () => {
    const { service, query } = setup();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 503 })));
    await expect(service.conversar('u1', 'Explique frações', [])).rejects.toMatchObject({ codigo: 'CHAT_INDISPONIVEL' });
    expect(query).toHaveBeenCalledTimes(1);
  });
});
