import { describe, expect, it } from "vitest";
import { embaralharAlternativas } from "./embaralhar-alternativas";
import type { NivelCompleto } from "./tipos";

describe("embaralhar alternativas", () => {
  it("altera a ordem preservando os IDs, textos e dados originais", () => {
    const alternativas = [
      { id: "a", texto: "Primeira" },
      { id: "b", texto: "Segunda" },
      { id: "c", texto: "Terceira" },
      { id: "d", texto: "Quarta" },
    ];
    const nivel = { questoes: [{ id: "q1", enunciado: "Pergunta", alternativas }] } as NivelCompleto;
    const resultado = embaralharAlternativas(nivel, () => 0);
    expect(resultado.questoes[0].alternativas.map((item) => item.id)).toEqual(["b", "c", "d", "a"]);
    expect(resultado.questoes[0].alternativas).toEqual([alternativas[1], alternativas[2], alternativas[3], alternativas[0]]);
    expect(nivel.questoes[0].alternativas).toEqual(alternativas);
  });
});
