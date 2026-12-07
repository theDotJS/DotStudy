import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import type { Root, RootContent, PhrasingContent } from "mdast";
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

// Em trilhas existentes, exemplos completos de HTML podem vir como código em linha.
// Separe-os sem transformar tags isoladas, como `<img>`, em blocos desnecessários.
function destacarExemplosHtml() {
  return (arvore: Root) => {
    arvore.children = arvore.children.flatMap((no): RootContent[] => {
      if (no.type !== "paragraph") return [no];
      const saida: RootContent[] = [];
      let texto: PhrasingContent[] = [];
      const adicionarTexto = () => {
        if (texto.some((item) => item.type !== "text" || item.value.trim())) {
          saida.push({ type: "paragraph", children: texto });
        }
        texto = [];
      };
      for (const item of no.children) {
        if (item.type === "inlineCode" && /<([a-z][\w-]*)\b[^>]*>[\s\S]*?<\/\1\s*>/i.test(item.value)) {
          adicionarTexto();
          saida.push({ type: "code", lang: "html", value: item.value });
        } else texto.push(item);
      }
      adicionarTexto();
      return saida;
    });
  };
}

export function TextoDoNivel({ conteudo, emBotao = false }: { conteudo: string; emBotao?: boolean }) {
  return (
    <Markdown
      remarkPlugins={[remarkGfm, remarkMath, destacarExemplosHtml]}
      rehypePlugins={[[rehypeKatex, { trust: false, maxSize: 10, maxExpand: 100, throwOnError: false }]]}
      components={emBotao ? { ...semLinks, ...dentroDeBotao } : semLinks}
      skipHtml
    >
      {limparCaracteresDeControle(conteudo)}
    </Markdown>
  );
}
