import { fontePermitida, validarConteudo } from './validar-conteudo.js';

// Cada `it` prova uma regra de docs/formato-do-conteudo.md, secao 3.

const DOMINIOS = ['pt.wikipedia.org', 'edu.br'];

function questao(ordem: number) {
  return {
    ordem,
    enunciado: `Pergunta ${ordem}?`,
    alternativas: ['a', 'b', 'c', 'd'].map((rotulo) => ({
      rotulo,
      texto: `Opcao ${rotulo}`,
      correta: rotulo === 'b',
    })),
  };
}

function nivel(ordem: number) {
  return {
    ordem,
    titulo: `Nivel ${ordem}`,
    objetivo: 'Ao final, a pessoa consegue identificar...',
    conteudo: 'Texto.',
    fontes: [{ titulo: 'Artigo', url: 'https://pt.wikipedia.org/wiki/Teste' }],
    questoes: [1, 2, 3, 4, 5].map(questao),
  };
}

function trilhaValida(qtd = 10) {
  return {
    trilha: { titulo: 'Trilha', descricao: 'Descricao.' },
    niveis: Array.from({ length: qtd }, (_, i) => nivel(i + 1)),
  };
}

function problemas(dados: unknown): string[] {
  const r = validarConteudo(dados, DOMINIOS);
  return r.ok ? [] : r.problemas;
}

describe('validarConteudo', () => {
  it('aceita uma trilha que cumpre todas as regras', () => {
    expect(problemas(trilhaValida())).toEqual([]);
  });

  it('F1: recusa menos de 8 e mais de 12 niveis', () => {
    expect(problemas(trilhaValida(7))[0]).toMatch(/^F1/);
    expect(problemas(trilhaValida(13))[0]).toMatch(/^F1/);
    expect(problemas(trilhaValida(8))).toEqual([]);
    expect(problemas(trilhaValida(12))).toEqual([]);
  });

  it('F1: recusa ordem repetida ou pulada', () => {
    const repetida = trilhaValida();
    repetida.niveis[1].ordem = 1;
    const pulada = trilhaValida();
    pulada.niveis[9].ordem = 11;
    expect(problemas(repetida)).toContainEqual(expect.stringMatching(/^F1/));
    expect(problemas(pulada)).toContainEqual(expect.stringMatching(/^F1/));
  });

  it('F2: recusa nivel sem conteudo', () => {
    const t = trilhaValida();
    t.niveis[2].conteudo = '  ';
    expect(problemas(t)).toEqual(['F2: Nivel 3 esta sem "conteudo".']);
  });

  it('F3: recusa nivel sem fonte e fonte fora da lista', () => {
    const t = trilhaValida();
    t.niveis[0].fontes = [];
    t.niveis[1].fontes = [{ titulo: 'Blog', url: 'https://blog.com/x' }];
    const p = problemas(t);
    expect(p).toHaveLength(2);
    expect(p.every((x) => x.startsWith('F3'))).toBe(true);
  });

  it('F4: recusa nivel com quantidade de questoes diferente de 5', () => {
    const t = trilhaValida();
    t.niveis[0].questoes.pop();
    expect(problemas(t)).toEqual([
      'F4: Nivel 1 tem 4 questoes. Precisa ter exatamente 5.',
    ]);
  });

  it('F5: recusa questao sem a alternativa d', () => {
    const t = trilhaValida();
    t.niveis[0].questoes[0].alternativas.pop();
    expect(problemas(t)[0]).toMatch(/^F5: Nivel 1, questao 1/);
  });

  it('F6: recusa zero ou duas alternativas corretas', () => {
    const t = trilhaValida();
    t.niveis[0].questoes[0].alternativas[1].correta = false;
    t.niveis[0].questoes[1].alternativas[0].correta = true;
    expect(problemas(t)).toEqual([
      'F6: Nivel 1, questao 1 tem 0 alternativas corretas. Precisa ter exatamente 1.',
      'F6: Nivel 1, questao 2 tem 2 alternativas corretas. Precisa ter exatamente 1.',
    ]);
  });

  it('F7: recusa url sem https', () => {
    const t = trilhaValida();
    t.niveis[0].fontes[0].url = 'http://pt.wikipedia.org/wiki/Teste';
    expect(problemas(t)[0]).toMatch(/^F7/);
  });

  it('nao quebra com arquivo vazio ou de outro formato', () => {
    expect(problemas({}).length).toBeGreaterThan(0);
    expect(problemas(null).length).toBeGreaterThan(0);
  });

  it('devolve so os campos que o banco conhece', () => {
    const t = trilhaValida() as ReturnType<typeof trilhaValida> & {
      comentario?: string;
    };
    t.comentario = 'revisado pela Adriana';
    const r = validarConteudo(t, DOMINIOS);
    expect(r.ok && 'comentario' in r.conteudo).toBe(false);
  });
});

describe('fontePermitida', () => {
  it('aceita o dominio e seus subdominios, e so eles', () => {
    expect(fontePermitida('https://pt.wikipedia.org/wiki/X', DOMINIOS)).toBe(
      true,
    );
    expect(fontePermitida('https://www.ufsc.edu.br/x', DOMINIOS)).toBe(true);
    expect(fontePermitida('https://en.wikipedia.org/wiki/X', DOMINIOS)).toBe(
      false,
    );
    expect(fontePermitida('https://naoedu.br/x', DOMINIOS)).toBe(false);
    expect(fontePermitida('nao e url', DOMINIOS)).toBe(false);
  });
});
