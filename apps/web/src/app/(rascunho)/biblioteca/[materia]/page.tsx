import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { materias } from "../materiais";
import estilos from "../biblioteca.module.css";

type Props = { params: Promise<{ materia: string }> };

export function generateStaticParams() {
  return materias.map(({ slug }) => ({ materia: slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { materia: slug } = await params;
  const materia = materias.find((item) => item.slug === slug);
  return { title: `${materia?.nome ?? "Biblioteca"} · Biblioteca · DotStudy` };
}

export default async function Materia({ params }: Props) {
  const { materia: slug } = await params;
  const materia = materias.find((item) => item.slug === slug);
  if (!materia) notFound();

  return (
    <section className={estilos.biblioteca}>
      <Link href="/biblioteca" className={estilos.voltar}>← Voltar à biblioteca</Link>
      <p className={estilos.chamada}>{materia.nome}</p>
      <h1 className={`ds-tp ${estilos.titulo}`}>{materia.tema}</h1>
      <p className={estilos.introducao}>{materia.descricao} Os links abrem os materiais originais em uma nova aba.</p>
      <h2 className={estilos.subtitulo}>Materiais e fontes</h2>
      <ul className={estilos.lista}>
        {materia.fontes.map((fonte) => (
          <li key={fonte.url}>
            <a href={fonte.url} target="_blank" rel="noopener noreferrer" className={estilos.fonte}>
              <span className={estilos.area}>{fonte.instituicao}{"detalhe" in fonte && fonte.detalhe ? ` · ${fonte.detalhe}` : ""}</span>
              <strong>{fonte.titulo}</strong>
              <span className={estilos.descricao}>{fonte.descricao}</span>
              <span className={estilos.acao}>Acessar material <span aria-hidden="true">↗</span><span className={estilos.somenteLeitor}> (abre em nova aba)</span></span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
