import type { Metadata } from "next";
import Link from "next/link";
import { materias } from "./materiais";
import estilos from "./biblioteca.module.css";

export const metadata: Metadata = { title: "Biblioteca · DotStudy" };

export default function Biblioteca() {
  return (
    <section className={estilos.biblioteca}>
      <p className={estilos.chamada}>Materiais de apoio</p>
      <h1 className={`ds-tp ${estilos.titulo}`}>Biblioteca</h1>
      <p className={estilos.introducao}>Explore materiais selecionados para aprofundar seus estudos. Escolha um assunto para conhecer as fontes.</p>
      <div className={estilos.grade}>
        {materias.map((materia) => (
          <Link key={materia.slug} href={`/biblioteca/${materia.slug}`} className={estilos.cartao}>
            <span className={estilos.area}>{materia.nome}</span>
            <strong>{materia.tema}</strong>
            <span className={estilos.descricao}>{materia.descricao}</span>
            <span className={estilos.acao}>Ver {materia.fontes.length} materiais <span aria-hidden="true">→</span></span>
          </Link>
        ))}
      </div>
      <p className={estilos.nota}>Os materiais são de sites externos e abrem em uma nova aba.</p>
    </section>
  );
}
