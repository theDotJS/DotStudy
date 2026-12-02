import type { Metadata } from "next";
import Link from "next/link";
import estilos from "../telas.module.css";

export const metadata: Metadata = {
  title: "Biblioteca · DotStudy",
};

// Os materiais serão adicionados à biblioteca após revisão das fontes.
const MATERIAS = [
  { nome: "Português", href: "/em-construcao" },
  { nome: "Matemática", href: "/biblioteca/matematica", detalhe: "Em construção" },
  { nome: "História", href: "/em-construcao" },
  { nome: "Geografia", href: "/em-construcao" },
  { nome: "Biologia", href: "/em-construcao" },
  { nome: "Química", href: "/em-construcao" },
  { nome: "Física", href: "/em-construcao" },
  { nome: "Filosofia", href: "/em-construcao" },
];

export default function Page() {
  return (
    <>
      <h1 className={`ds-tp ${estilos.tituloDaTela}`}>Biblioteca</h1>
      <div className={estilos.grade4}>
        {MATERIAS.map((materia) => (
          <Link
            key={materia.nome}
            href={materia.href}
            className={`ds-pil ${estilos.pilulaAlta} ${materia.detalhe ? estilos.destaque : ""}`}
          >
            {materia.nome}
            <small>{materia.detalhe ?? "Em breve"}</small>
          </Link>
        ))}
      </div>
    </>
  );
}
