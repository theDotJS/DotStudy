import type { Metadata } from "next";
import Link from "next/link";
import estilos from "../telas.module.css";

export const metadata: Metadata = { title: "Provas · DotStudy" };

export default function Page() {
  return <>
    <h1 className={`ds-tp ${estilos.tituloDaTela}`}>Provas</h1>
    <p className="ds-mu">A área de provas está em construção. Por enquanto, pratique com as questões da sua trilha.</p>
    <Link href="/mapa" className="ds-ama">Ir para minha trilha</Link>
  </>;
}
