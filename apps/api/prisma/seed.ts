// Seed do conteudo: le o JSON aprovado e grava no banco (tarefa S4 de Banco de Dados).
// Formato e regras: docs/formato-do-conteudo.md.
//
//   npm run db:seed              (na raiz) grava prisma/conteudo/trilha.json
//   npm run db:seed:exemplo      (na raiz) grava a trilha de exemplo, para desenvolver
//
// Pode rodar quantas vezes quiser. Ele nao cria trilha nova: atualiza no lugar a trilha que a
// API ja serve (a mais antiga, ver progresso.service.ts), nivel por `ordem`, questao por `ordem`,
// alternativa por `rotulo`. Assim os ids nao mudam e o progresso de quem ja jogou continua valendo.
//
// Tudo numa transacao: se qualquer coisa falhar, nada e gravado.

import { PrismaClient } from '@prisma/client';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validarConteudo, type ConteudoDaTrilha } from './validar-conteudo.js';

const PASTA = join(dirname(fileURLToPath(import.meta.url)), 'conteudo');
const PADRAO = join(PASTA, 'trilha.json');

// Apagar nivel apaga junto as tentativas e conclusoes de quem jogou. So com pedido explicito.
const FLAG_REMOVER = '--remover-niveis-extras';

function lerJson(caminho: string): unknown {
  return JSON.parse(readFileSync(caminho, 'utf8'));
}

function sair(mensagem: string): never {
  console.error(`\n${mensagem}\n`);
  process.exit(1);
}

async function gravar(
  prisma: PrismaClient,
  { trilha, niveis }: ConteudoDaTrilha,
  removerExtras: boolean,
) {
  return prisma.$transaction(
    async (tx) => {
      const existente = await tx.trilha.findFirst({
        orderBy: { criadoEm: 'asc' },
      });
      const { id: trilhaId } = existente
        ? await tx.trilha.update({ where: { id: existente.id }, data: trilha })
        : await tx.trilha.create({ data: trilha });

      // Nivel que esta no banco e nao esta no arquivo (o arquivo encolheu de 12 para 10, por exemplo).
      const ordens = niveis.map((n) => n.ordem);
      const extras = await tx.nivel.findMany({
        where: { trilhaId, ordem: { notIn: ordens } },
        select: { ordem: true },
      });
      if (extras.length > 0 && !removerExtras)
        throw new Error(
          `O banco tem niveis que o arquivo nao tem (ordem ${extras.map((e) => e.ordem).join(', ')}).\n` +
            `Apagar esses niveis apaga junto as tentativas e o progresso ligados a eles.\n` +
            `Se e isso mesmo, rode de novo com ${FLAG_REMOVER}.`,
        );
      await tx.nivel.deleteMany({
        where: { trilhaId, ordem: { notIn: ordens } },
      });

      for (const { fontes, questoes, ...nivel } of niveis) {
        const { id: nivelId } = await tx.nivel.upsert({
          where: { trilhaId_ordem: { trilhaId, ordem: nivel.ordem } },
          create: { ...nivel, trilhaId },
          update: nivel,
        });

        // Fonte nao tem nada apontando para ela: trocar tudo e mais simples que comparar.
        await tx.fonte.deleteMany({ where: { nivelId } });
        await tx.fonte.createMany({
          data: fontes.map((f) => ({ ...f, nivelId })),
        });

        // Questao e alternativa tambem nao sao referenciadas por tentativa (ela guarda so o placar).
        await tx.questao.deleteMany({
          where: { nivelId, ordem: { notIn: questoes.map((q) => q.ordem) } },
        });
        for (const { alternativas, ...questao } of questoes) {
          const { id: questaoId } = await tx.questao.upsert({
            where: { nivelId_ordem: { nivelId, ordem: questao.ordem } },
            create: { ...questao, nivelId },
            update: questao,
          });
          await tx.alternativa.deleteMany({
            where: {
              questaoId,
              rotulo: { notIn: alternativas.map((a) => a.rotulo) },
            },
          });
          for (const alt of alternativas)
            await tx.alternativa.upsert({
              where: { questaoId_rotulo: { questaoId, rotulo: alt.rotulo } },
              create: { ...alt, questaoId },
              update: alt,
            });
        }
      }

      const outras = await tx.trilha.count({
        where: { id: { not: trilhaId } },
      });
      return { trilhaId, criada: !existente, removidos: extras.length, outras };
    },
    { timeout: 60_000 },
  );
}

async function main() {
  const args = process.argv.slice(2);
  const removerExtras = args.includes(FLAG_REMOVER);
  const caminho = resolve(args.find((a) => !a.startsWith('--')) ?? PADRAO);

  if (!existsSync(caminho))
    sair(
      `Arquivo nao encontrado: ${caminho}\n` +
        `O conteudo aprovado mora em apps/api/prisma/conteudo/trilha.json (docs/formato-do-conteudo.md).\n` +
        `Enquanto ele nao existe, use a trilha de exemplo: npm run db:seed:exemplo`,
    );

  const { dominios } = lerJson(join(PASTA, 'fontes-permitidas.json')) as {
    dominios: string[];
  };
  const resultado = validarConteudo(lerJson(caminho), dominios);
  if (!resultado.ok)
    sair(
      `O arquivo tem ${resultado.problemas.length} problema(s). Nada foi gravado.\n\n` +
        resultado.problemas.map((p) => `  - ${p}`).join('\n'),
    );

  const prisma = new PrismaClient();
  try {
    const r = await gravar(prisma, resultado.conteudo, removerExtras);
    const { trilha, niveis } = resultado.conteudo;
    console.log(
      `\nTrilha "${trilha.titulo}" ${r.criada ? 'criada' : 'atualizada'}: ${niveis.length} niveis, ` +
        `${niveis.length * niveis[0].questoes.length} questoes.` +
        (r.removidos > 0
          ? ` ${r.removidos} nivel(is) extra(s) removido(s).`
          : ''),
    );
    if (r.outras > 0)
      console.warn(
        `Aviso: o banco tem mais ${r.outras} trilha(s). O mapa mostra so a mais antiga, que e a que o seed atualizou.`,
      );
  } catch (erro) {
    sair(
      `Nada foi gravado. ${erro instanceof Error ? erro.message : String(erro)}`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

void main();
