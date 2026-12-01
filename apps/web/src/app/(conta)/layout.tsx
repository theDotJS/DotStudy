import Image from "next/image";
import Link from "next/link";
import { imagem } from "@/lib/caminho";
import estilos from "./conta.module.css";

// Entrar e cadastro: topo sem o menu "|||", porque quem ainda não entrou não tem para onde navegar
// dentro do app. O logo volta para a landing.
export default function LayoutDaConta({ children }: LayoutProps<"/">) {
  return (
    <div className={estilos.pagina}>
      <header className={estilos.topo}>
        <Link href="/" aria-label="DotStudy, voltar para o início" className={estilos.logo}>
          <Image src={imagem("logo.svg")} alt="" width={742} height={172} unoptimized priority />
        </Link>
        <Image className={estilos.gatoTopo} src={imagem("gato-topo.svg")} alt="" width={295} height={128} unoptimized />
      </header>
      <main className={estilos.moldura}>{children}</main>
    </div>
  );
}
