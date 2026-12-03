import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TextoDoNivel } from "./texto-do-nivel";

describe("formatação de conteúdo de estudo", () => {
  it("mantém a indentação de código e exibe matemática com MathML", () => {
    const texto = 'Use `print()`.\n\n```python\nif x:\n    print(x)\n```\n\n$\\frac{1}{2}$';
    const html = renderToStaticMarkup(<TextoDoNivel conteudo={texto} />);
    expect(html).toContain("<pre><code");
    expect(html).toContain("if x:\n    print(x)");
    expect(html).toContain("<math");
    expect(html).toContain("<mfrac>");
  });

  it("corrige sequências de controle em conteúdo já salvo antes de renderizar a fórmula", () => {
    const html = renderToStaticMarkup(<TextoDoNivel conteudo={'$\u001b[?25l\\Delta=b^2-4ac$'} />);
    expect(html).toContain("<math");
    expect(html).not.toContain("?25l");
    expect(html).toContain("Δ");
  });

  it("não coloca elementos de bloco ou links interativos dentro da alternativa", () => {
    const texto = 'Uma fração $\\frac{1}{2}$ e [um link](https://example.com).\n\n```python\nprint(1)\n```';
    const html = renderToStaticMarkup(<button><TextoDoNivel conteudo={texto} emBotao /></button>);
    expect(html).toContain("<math");
    expect(html).toContain("print(1)");
    expect(html).not.toMatch(/<(?:p|pre|a|div)(?:\s|>)/);
  });

  it("mantém erros matemáticos visíveis e ignora HTML de entrada", () => {
    const html = renderToStaticMarkup(<TextoDoNivel conteudo={'$\\frac{$ <img src="https://example.com/x">'} />);
    expect(html).toContain("\\frac{");
    expect(html).not.toContain("<img");
  });

  it("continua mostrando textos antigos com listas e negrito", () => {
    const html = renderToStaticMarkup(<TextoDoNivel conteudo={'**Conceito**\n\n- Primeiro\n- Segundo'} />);
    expect(html).toContain("<strong>Conceito</strong>");
    expect(html).toContain("<li>Primeiro</li>");
  });
});
