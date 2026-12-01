import type { Metadata } from "next";
import Link from "next/link";
import estilos from "../telas.module.css";
import provas from "./provas.module.css";

export const metadata: Metadata = {
  title: "Provas · DotStudy",
};

// Fora do MVP: navegação do rascunho. Só Exatas tem tela desenhada; os percentuais são os de exemplo.
const AREAS = [
  { nome: "Humanas", materias: "Português, História, Geografia, Filosofia", progresso: 10, href: "/em-construcao" },
  { nome: "Exatas", materias: "Matemática, Física, Química", progresso: 67, href: "/provas/exatas" },
];

export default function Page() {
  return (
    <>
      <h1 className={`ds-tp ${estilos.tituloDaTela}`}>Provas</h1>
      <div className={`${estilos.grade2} ${provas.areas}`}>
        {AREAS.map((area) => (
          <Link key={area.nome} href={area.href} className={`ds-pil ${provas.area}`}>
            <b>{area.nome}</b>
            <span className={provas.materias}>{area.materias}</span>
            <span
              className="ds-barra"
              role="progressbar"
              aria-label={`Progresso em ${area.nome}`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={area.progresso}
            >
              <span style={{ width: `${area.progresso}%` }} />
            </span>
            <span className={provas.materias}>{area.progresso}% concluído</span>
          </Link>
        ))}
      </div>
    </>
  );
}
