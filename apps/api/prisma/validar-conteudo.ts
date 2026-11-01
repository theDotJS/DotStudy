// Confere o arquivo de conteudo antes do seed gravar qualquer coisa.
// As regras F1 a F7 estao em docs/formato-do-conteudo.md, secao 3.
//
// Funcao pura: recebe o JSON ja lido e devolve a lista de problemas.
// Lista vazia significa que o arquivo pode ir para o banco.

export interface ConteudoDaTrilha {
  trilha: { titulo: string; descricao: string };
  niveis: {
    ordem: number;
    titulo: string;
    objetivo: string;
    conteudo: string;
    fontes: { titulo: string; url: string }[];
    questoes: {
      ordem: number;
      enunciado: string;
      alternativas: { rotulo: string; texto: string; correta: boolean }[];
    }[];
  }[];
}

export const MIN_NIVEIS = 8;
export const MAX_NIVEIS = 12;
export const QUESTOES_POR_NIVEL = 5;
export const ROTULOS = ['a', 'b', 'c', 'd'];

export type Resultado =
  { ok: true; conteudo: ConteudoDaTrilha } | { ok: false; problemas: string[] };

const texto = (v: unknown): v is string =>
  typeof v === 'string' && v.trim() !== '';

const lista = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

const obj = (v: unknown): Record<string, unknown> =>
  typeof v === 'object' && v !== null ? (v as Record<string, unknown>) : {};

// F3: o dominio da URL e um dos permitidos ou subdominio dele.
// "edu.br" aceita "ufsc.edu.br"; "pt.wikipedia.org" nao aceita "en.wikipedia.org".
export function fontePermitida(url: string, dominios: string[]): boolean {
  let host: string;
  try {
    host = new URL(url).hostname.toLowerCase();
  } catch {
    return false;
  }
  return dominios.some((d) => host === d || host.endsWith(`.${d}`));
}

// Confere se `valores` e exatamente 1, 2, ..., n, sem repetir e sem pular.
function sequencia(valores: unknown[]): boolean {
  const ordenados = [...valores].sort((a, b) => Number(a) - Number(b));
  return ordenados.every((v, i) => v === i + 1);
}

export function validarConteudo(
  dados: unknown,
  dominiosPermitidos: string[],
): Resultado {
  const problemas: string[] = [];
  const raiz = obj(dados);
  const trilha = obj(raiz.trilha);

  if (!texto(trilha.titulo) || !texto(trilha.descricao))
    problemas.push('Trilha: "titulo" e "descricao" sao obrigatorios.');

  const niveis = lista(raiz.niveis).map(obj);

  // F1
  if (niveis.length < MIN_NIVEIS || niveis.length > MAX_NIVEIS)
    problemas.push(
      `F1: a trilha tem ${niveis.length} niveis. Precisa ter entre ${MIN_NIVEIS} e ${MAX_NIVEIS}.`,
    );
  if (!sequencia(niveis.map((n) => n.ordem)))
    problemas.push(
      `F1: a "ordem" dos niveis precisa ser 1, 2, 3... sem repetir e sem pular. Veio: ${niveis.map((n) => String(n.ordem)).join(', ')}.`,
    );

  niveis.forEach((nivel, i) => {
    const onde =
      typeof nivel.ordem === 'number'
        ? `Nivel ${nivel.ordem}`
        : `Nivel na posicao ${i + 1}`;

    // F2
    for (const campo of ['titulo', 'objetivo', 'conteudo'])
      if (!texto(nivel[campo]))
        problemas.push(`F2: ${onde} esta sem "${campo}".`);

    // F3 e F7
    const fontes = lista(nivel.fontes).map(obj);
    if (fontes.length === 0)
      problemas.push(`F3: ${onde} nao tem nenhuma fonte.`);
    fontes.forEach((fonte, f) => {
      const qual = `${onde}, fonte ${f + 1}`;
      if (!texto(fonte.titulo))
        problemas.push(`F3: ${qual} esta sem "titulo".`);
      if (!texto(fonte.url) || !fonte.url.startsWith('https://'))
        problemas.push(`F7: ${qual} precisa de "url" comecando com https://.`);
      else if (!fontePermitida(fonte.url, dominiosPermitidos))
        problemas.push(
          `F3: ${qual} (${fonte.url}) nao e de um dominio permitido. Permitidos: ${dominiosPermitidos.join(', ')}.`,
        );
    });

    // F4
    const questoes = lista(nivel.questoes).map(obj);
    if (questoes.length !== QUESTOES_POR_NIVEL)
      problemas.push(
        `F4: ${onde} tem ${questoes.length} questoes. Precisa ter exatamente ${QUESTOES_POR_NIVEL}.`,
      );
    else if (!sequencia(questoes.map((q) => q.ordem)))
      problemas.push(
        `F4: a "ordem" das questoes do ${onde} precisa ser 1 a ${QUESTOES_POR_NIVEL}.`,
      );

    questoes.forEach((questao, q) => {
      const qual = `${onde}, questao ${typeof questao.ordem === 'number' ? questao.ordem : q + 1}`;
      if (!texto(questao.enunciado))
        problemas.push(`F4: ${qual} esta sem "enunciado".`);

      const alternativas = lista(questao.alternativas).map(obj);
      const rotulos = alternativas.map((a) => a.rotulo).sort();

      // F5
      if (rotulos.join() !== ROTULOS.join())
        problemas.push(
          `F5: ${qual} precisa das alternativas a, b, c e d, uma de cada. Veio: ${rotulos.join(', ') || 'nenhuma'}.`,
        );
      alternativas.forEach((alt) => {
        if (!texto(alt.texto))
          problemas.push(
            `F5: ${qual}, alternativa "${String(alt.rotulo)}" esta sem "texto".`,
          );
        if (typeof alt.correta !== 'boolean')
          problemas.push(
            `F6: ${qual}, alternativa "${String(alt.rotulo)}" precisa de "correta": true ou false.`,
          );
      });

      // F6
      const corretas = alternativas.filter((a) => a.correta === true).length;
      if (corretas !== 1)
        problemas.push(
          `F6: ${qual} tem ${corretas} alternativas corretas. Precisa ter exatamente 1.`,
        );
    });
  });

  if (problemas.length > 0) return { ok: false, problemas };
  return { ok: true, conteudo: limpar(dados as ConteudoDaTrilha) };
}

// Copia so os campos que o banco conhece. Uma chave a mais no JSON (um comentario,
// um campo da planilha) seria recusada pelo Prisma no meio da gravacao.
function limpar({ trilha, niveis }: ConteudoDaTrilha): ConteudoDaTrilha {
  return {
    trilha: { titulo: trilha.titulo, descricao: trilha.descricao },
    niveis: niveis.map((n) => ({
      ordem: n.ordem,
      titulo: n.titulo,
      objetivo: n.objetivo,
      conteudo: n.conteudo,
      fontes: n.fontes.map((f) => ({ titulo: f.titulo, url: f.url })),
      questoes: n.questoes.map((q) => ({
        ordem: q.ordem,
        enunciado: q.enunciado,
        alternativas: q.alternativas.map((a) => ({
          rotulo: a.rotulo,
          texto: a.texto,
          correta: a.correta,
        })),
      })),
    })),
  };
}
