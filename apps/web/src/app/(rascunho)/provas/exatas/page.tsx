import type { Metadata } from "next";
import Link from "next/link";
import estilos from "../../telas.module.css";

export const metadata: Metadata = { title: "Provas de Exatas · DotStudy" };

export default function Page() {
  return <>
    <h1 className={`ds-tp ${estilos.tituloDaTela}`}>Provas de Exatas</h1>
    <p className="ds-mu">Esta área está em construção. As questões disponíveis ficam nos níveis da sua trilha.</p>
    <Link href="/mapa" className="ds-ama">Ir para minha trilha</Link>
  </>;
}
