import { describe, expect, it } from 'vitest';
import { contemDadosSensiveisOuLink, interpretarDificuldade, validar } from './dotchat.service.js';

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
  it('identifica início do zero, foco específico, pré-requisito e frações', () => {
    expect(interpretarDificuldade('Quero aprender a soma de frações, mas conheço números inteiros. Estou começando do zero.')).toEqual({
      comecarDoZero: true,
      pedeFocoEspecifico: true,
      informaPreRequisito: true,
      trabalhaFracoes: true,
    });
  });

  it('não transforma uma dificuldade vaga em um tópico inventado', () => {
    expect(interpretarDificuldade('Não entendo nada do assunto.').comecarDoZero).toBe(false);
    expect(interpretarDificuldade('Tenho dificuldade com exemplos.').pedeFocoEspecifico).toBe(false);
  });

  it('aceita uma trilha com exercícios completos', () => {
    expect(validar(plano()).niveis).toHaveLength(3);
  });
  it('rejeita resposta incompleta e gabarito ambíguo', () => {
    const incompleto = plano();
    incompleto.niveis.pop();
    expect(() => validar(incompleto)).toThrow();
    const ambiguo = plano();
    ambiguo.niveis[0].questoes[0].alternativas[1].correta = true;
    expect(() => validar(ambiguo)).toThrow();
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
