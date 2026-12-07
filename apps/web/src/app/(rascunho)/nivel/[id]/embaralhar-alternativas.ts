import type { NivelCompleto } from "./tipos";

// Embaralha a apresentação sem mudar os IDs enviados para correção.
export function embaralharAlternativas(nivel: NivelCompleto, aleatorio = Math.random): NivelCompleto {
  return {
    ...nivel,
    questoes: nivel.questoes.map((questao) => {
      const alternativas = [...questao.alternativas];
      for (let i = alternativas.length - 1; i > 0; i--) {
        const j = Math.floor(aleatorio() * (i + 1));
        [alternativas[i], alternativas[j]] = [alternativas[j], alternativas[i]];
      }
      return { ...questao, alternativas };
    }),
  };
}
