// Dados locais para a versão estática de apresentação. Nenhuma chamada sai do navegador.
const trilha = { id: "demo", titulo: "Programação: Python básico", descricao: "Uma trilha criada para sua dificuldade.", totalNiveis: 3 };
const titulos = ["Primeiros passos: exibir e guardar valores", "Entrada, conversão e decisões", "Repetições e funções"];
const niveis = titulos.map((titulo, i) => ({ nivelId: String(i + 1), ordem: i + 1, titulo, estado: "concluido", melhorPercentual: i === 2 ? 80 : 100 }));
const questoes = [
  { enunciado: "Qual comando exibe uma mensagem em Python?", certa: "print()", outras: ["input()", "if", "while"] },
  { enunciado: "Qual função recebe texto digitado pela pessoa usuária?", certa: "input()", outras: ["print()", "int()", "len()"] },
  { enunciado: "Qual valor é um número inteiro?", certa: "42", outras: ["'olá'", "3.5", "'42'"] },
  { enunciado: "Qual símbolo é usado para atribuir um valor a uma variável?", certa: "=", outras: ["==", ">", "!="] },
  { enunciado: "Qual comando inicia uma decisão?", certa: "if", outras: ["print", "input", "def"] },
];

export async function respostaDemo(caminho: string, opcoes: RequestInit): Promise<unknown> {
  if (caminho === "/me/profile") {
    const nome = opcoes.method === "PATCH" ? (JSON.parse(String(opcoes.body)) as { nome: string }).nome : "Granola";
    return { id: "demo", nome, email: "exemplo@dotstudy.local" };
  }
  if (caminho === "/me/progress") return { trilhaId: trilha.id, niveis };
  if (caminho === "/me/dotchat") return { trilha };
  if (caminho.startsWith("/auth/")) return { token: "demonstracao", usuario: { id: "demo", nome: "Granola", email: "exemplo@dotstudy.local" } };
  const match = caminho.match(/^\/levels\/(\d+)(\/submit)?$/);
  if (match) {
    const ordem = Number(match[1]);
    if (match[2]) {
      const dados = JSON.parse(String(opcoes.body ?? "{}")) as { respostas?: { questaoId: string; alternativaId: string }[] };
      const porQuestao = (dados.respostas ?? []).map((r) => ({ questaoId: r.questaoId, correta: r.alternativaId.endsWith("-a") }));
      const acertos = porQuestao.filter((q) => q.correta).length;
      return { acertos, total: 5, percentual: acertos * 20, notaDeCorte: 70, aprovado: acertos >= 4, porQuestao, proximoNivelLiberado: acertos >= 4 && ordem < 3 ? { id: String(ordem + 1), ordem: ordem + 1 } : null };
    }
    return { id: String(ordem), ordem, titulo: titulos[ordem - 1], conteudo: "Este é um conteúdo de exemplo para apresentar as telas do DotStudy.\n\nPython permite guardar informações em variáveis e mostrar mensagens com a função `print()`.\n\n```python\nnome = 'Dot'\nprint('Olá,', nome)\n```\n\nAo terminar, responda às cinco questões de demonstração.", fontes: [], questoes: questoes.map((q, i) => ({ id: `q${i + 1}`, enunciado: q.enunciado, alternativas: [q.certa, ...q.outras].map((texto, j) => ({ id: `q${i + 1}-${String.fromCharCode(97 + j)}`, texto })) })) };
  }
  throw new Error(`Operação indisponível na demonstração: ${caminho}`);
}
