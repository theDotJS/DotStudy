import { afterEach, describe, expect, it, vi } from 'vitest';
import { DotchatService, contemDadosSensiveisOuLink, interpretarDificuldade, validar } from './dotchat.service.js';
import type { PrismaService } from '../prisma/prisma.service.js';
import type { ConfigService } from '@nestjs/config';

function plano() {
  return { situacao: 'pronta' as const, niveis: Array.from({ length: 3 }, () => ({
    titulo: 'Título', objetivo: 'Objetivo', conteudo: 'Conteúdo',
    questoes: Array.from({ length: 5 }, () => ({
      enunciado: 'Pergunta?', alternativas: [
        { texto: 'Um', correta: true }, { texto: 'Dois', correta: false },
        { texto: 'Três', correta: false }, { texto: 'Quatro', correta: false },
      ],
    })),
  })) };
}

describe('validação da trilha gerada', () => {
  it('interpreta foco, pré-requisito, início explícito e frações', () => {
    expect(interpretarDificuldade('Quero aprender a soma de frações, mas conheço números inteiros. Estou começando do zero.')).toEqual({
      comecarDoZero: true,
      pedeFocoEspecifico: true,
      informaPreRequisito: true,
      trabalhaFracoes: true,
    });
  });
  it('não trata “não entendo nada” como início do zero automaticamente', () => {
    expect(interpretarDificuldade('Não entendo nada do assunto.')).toMatchObject({ comecarDoZero: false, pedeFocoEspecifico: false });
  });

  it('aceita uma trilha com exercícios completos', () => {
    expect(validar(plano()).niveis).toHaveLength(3);
  });
  it('remove sequências de controle da IA sem perder fórmulas ou indentação', () => {
    const entrada = plano();
    entrada.niveis[0].conteudo = '$\u001b[?25l\\Delta=b^2-4ac$\n```python\n    print(1)\n```';
    entrada.niveis[0].questoes[0].alternativas[0].texto = '\u0000Resposta';
    const resultado = validar(entrada);
    expect(resultado.niveis[0].conteudo).toBe('$\\Delta=b^2-4ac$\n```python\n    print(1)\n```');
    expect(resultado.niveis[0].questoes[0].alternativas[0].texto).toBe('Resposta');
    entrada.niveis[0].questoes[0].alternativas[0].texto = '\u0000';
    expect(() => validar(entrada)).toThrow();
  });
  it('rejeita resposta incompleta e gabarito ambíguo', () => {
    const incompleto = plano();
    incompleto.niveis.pop();
    expect(() => validar(incompleto)).toThrow();
    const ambiguo = plano();
    ambiguo.niveis[0].questoes[0].alternativas[1].correta = true;
    expect(() => validar(ambiguo)).toThrow();
  });
  it('rejeita alternativas repetidas mesmo com diferenças superficiais', () => {
    for (const [a, b] of [
      ['Resposta igual', 'Resposta igual'],
      ['  Resposta   Igual ', 'resposta igual'],
      ['CANÇÃO', 'canc\u0327a\u0303o'],
      ['**Quatro**', 'quatro'],
      ['$\\frac{1}{2}$', '\\frac{1}{2}'],
    ]) {
      const entrada = plano();
      entrada.niveis[2].questoes[4].alternativas[0].texto = a;
      entrada.niveis[2].questoes[4].alternativas[1].texto = b;
      expect(() => validar(entrada)).toThrow(expect.objectContaining({ codigo: 'ALTERNATIVAS_REPETIDAS' }));
    }
  });
  it('compara duplicatas apenas dentro de cada questão', () => {
    const entrada = plano();
    entrada.niveis[0].questoes[0].alternativas[0].texto = 'Mesmo texto';
    entrada.niveis[0].questoes[1].alternativas[0].texto = 'Mesmo texto';
    expect(validar(entrada).niveis).toHaveLength(3);
  });
  it('aceita pedido de esclarecimento somente sem níveis', () => {
    expect(validar({ situacao: 'esclarecer', niveis: [] }).situacao).toBe('esclarecer');
    expect(() => validar({ situacao: 'esclarecer', niveis: plano().niveis })).toThrow();
    expect(() => validar({ situacao: 'ignorada', niveis: [] })).toThrow();
  });
  it('rejeita padrões evidentes sem bloquear uma dificuldade comum', () => {
    expect(contemDadosSensiveisOuLink('tenho dificuldade de decorar fórmulas')).toBe(false);
    expect(contemDadosSensiveisOuLink('meu email é nome@exemplo.com')).toBe(true);
    expect(contemDadosSensiveisOuLink('veja https://exemplo.com')).toBe(true);
    expect(contemDadosSensiveisOuLink('chave sk-proj-abcdefghijklmnopqrstuvwxyz')).toBe(true);
  });
});

describe('geração com tema livre', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('envia o tema ao provedor e não atribui uma fonte não verificada', async () => {
    const criar = vi.fn().mockResolvedValue({ id: '1', titulo: 'Fotossíntese' });
    const atualizar = vi.fn().mockResolvedValue({ count: 1 });
    const prisma = {
      trilha: { findUnique: vi.fn().mockResolvedValue(null) },
      geracaoTrilha: { upsert: vi.fn(), updateMany: atualizar },
      $transaction: async (fn: (tx: unknown) => unknown) => fn({ geracaoTrilha: { updateMany: atualizar }, trilha: { create: criar } }),
    };
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ status: 'completed', output: [{ content: [{ type: 'output_text', text: JSON.stringify(plano()) }] }] })));
    vi.stubGlobal('fetch', fetchMock);
    const service = new DotchatService(prisma as unknown as PrismaService, { get: () => 'chave-teste' } as unknown as ConfigService);
    await service.criar('usuario', '  Fotossíntese  ', 'Entender as etapas');
    const corpo = JSON.parse(String(fetchMock.mock.calls[0][1].body));
    expect(JSON.parse(corpo.input)).toEqual({ materia: 'Fotossíntese', dificuldade: 'Entender as etapas' });
    const dados = criar.mock.calls[0][0].data;
    expect(dados.titulo).toBe('Fotossíntese');
    expect(dados.niveis.create).toHaveLength(3);
    expect(dados.niveis.create[0].fontes).toBeUndefined();
  });

  it('não salva trilha com alternativas repetidas e libera a reserva', async () => {
    const entrada = plano();
    entrada.niveis[1].questoes[0].alternativas[1].texto = ' UM ';
    const atualizar = vi.fn().mockResolvedValue({ count: 1 });
    const transacao = vi.fn();
    const prisma = {
      trilha: { findUnique: vi.fn().mockResolvedValue(null) },
      geracaoTrilha: { upsert: vi.fn(), updateMany: atualizar },
      $transaction: transacao,
    };
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ status: 'completed', output: [{ content: [{ type: 'output_text', text: JSON.stringify(entrada) }] }] })));
    vi.stubGlobal('fetch', fetchMock);
    const service = new DotchatService(prisma as unknown as PrismaService, { get: () => 'chave-teste' } as unknown as ConfigService);
    await expect(service.criar('usuario', 'Fotossíntese', 'Entender as etapas')).rejects.toMatchObject({ codigo: 'ALTERNATIVAS_REPETIDAS' });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(transacao).not.toHaveBeenCalled();
    expect(atualizar).toHaveBeenCalledTimes(2);
    expect(atualizar.mock.calls[1][0].data).toEqual({ emAndamento: false, reservaId: null });
  });

  it('rejeita dados sensíveis no tema antes de reservar uma tentativa', async () => {
    const prisma = { trilha: { findUnique: vi.fn() }, geracaoTrilha: { upsert: vi.fn() } };
    const service = new DotchatService(prisma as unknown as PrismaService, {} as ConfigService);
    await expect(service.criar('usuario', 'nome@exemplo.com', 'Entender o assunto')).rejects.toMatchObject({ codigo: 'DADOS_NAO_PERMITIDOS' });
    expect(prisma.geracaoTrilha.upsert).not.toHaveBeenCalled();
  });
});
