import type { Metadata } from "next";
import Link from "next/link";
import estilos from "../../telas.module.css";

export const metadata: Metadata = { title: "Matemática · Biblioteca · DotStudy" };

export default function Page() {
  return <>
    <h1 className={`ds-tp ${estilos.tituloDaTela}`}>Matemática</h1>
    <p className="ds-mu">Os materiais de Matemática estão sendo preparados para a biblioteca.</p>
    <Link href="/biblioteca" className="ds-ama">Voltar à biblioteca</Link>
  </>;
}
