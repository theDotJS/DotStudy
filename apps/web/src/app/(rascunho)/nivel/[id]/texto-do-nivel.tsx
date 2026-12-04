import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import estilos from "./texto-do-nivel.module.css";

// Alternativas ficam dentro de botões: nelas, só usamos elementos de texto.
const dentroDeBotao: Components = {
  p: ({ children }) => <span className={estilos.paragrafo}>{children}</span>,
  pre: ({ children }) => <span className={estilos.blocoCodigo}>{children}</span>,
  div: ({ children, className }) => <span className={`${estilos.bloco} ${className ?? ""}`}>{children}</span>,
  ul: ({ children }) => <span className={estilos.bloco}>{children}</span>,
  ol: ({ children }) => <span className={estilos.bloco}>{children}</span>,
  li: ({ children }) => <span className={estilos.itemLista}>• {children}</span>,
  blockquote: ({ children }) => <span className={estilos.bloco}>{children}</span>,
  h1: ({ children }) => <span className={estilos.bloco}>{children}</span>,
  h2: ({ children }) => <span className={estilos.bloco}>{children}</span>,
  h3: ({ children }) => <span className={estilos.bloco}>{children}</span>,
  h4: ({ children }) => <span className={estilos.bloco}>{children}</span>,
  h5: ({ children }) => <span className={estilos.bloco}>{children}</span>,
  h6: ({ children }) => <span className={estilos.bloco}>{children}</span>,
  table: ({ children }) => <span className={estilos.bloco}>{children}</span>,
  thead: ({ children }) => <span className={estilos.bloco}>{children}</span>,
  tbody: ({ children }) => <span className={estilos.bloco}>{children}</span>,
  tr: ({ children }) => <span className={estilos.bloco}>{children}</span>,
  th: ({ children }) => <span>{children} </span>,
  td: ({ children }) => <span>{children} </span>,
  hr: () => <span className={estilos.bloco}>—</span>,
};

const semLinks: Components = {
  a: ({ children }) => <>{children}</>,
  img: ({ alt }) => <>{alt || ""}</>,
  input: () => null,
};

export function limparCaracteresDeControle(texto: string): string {
  // Usamos RegExp para não inserir caracteres de controle reais no código-fonte.
  return texto.replace(new RegExp("\\x1b\\[[0-?]*[ -/]*[@-~]", "g"), "")
    .replace(new RegExp("[\\x00-\\x08\\x0b\\x0c\\x0e-\\x1f\\x7f]", "g"), "");
}

export function TextoDoNivel({ conteudo, emBotao = false }: { conteudo: string; emBotao?: boolean }) {
  return (
    <Markdown
      remarkPlugins={[remarkGfm, remarkMath]}
      rehypePlugins={[[rehypeKatex, { trust: false, maxSize: 10, maxExpand: 100, throwOnError: false }]]}
      components={emBotao ? { ...semLinks, ...dentroDeBotao } : semLinks}
      skipHtml
    >
      {limparCaracteresDeControle(conteudo)}
    </Markdown>
  );
}
