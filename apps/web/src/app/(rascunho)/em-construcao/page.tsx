import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { imagem } from "@/lib/caminho";
import estilos from "./em-construcao.module.css";

// Destino de todo botão cuja tela ainda não existe.
export const metadata: Metadata = {
  title: "Em construção · DotStudy",
};

export default function Page() {
  return (
    <div className={estilos.tela}>
      <Image
        className={estilos.obras}
        src={imagem("obras.svg")}
        alt="Gatos de capacete pintando e serrando ao lado de uma placa de obra"
        width={1202}
        height={584}
        unoptimized
        priority
      />
      <div className={estilos.texto}>
        <h1 className="ds-u">Ainda em construção</h1>
        <p className="ds-mu">Esta parte do DotStudy está sendo feita. Enquanto isso, sua trilha continua de onde parou.</p>
        <Link href="/mapa" className="ds-ama">
          Voltar ao mapa
        </Link>
      </div>
    </div>
  );
}
