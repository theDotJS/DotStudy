import type { Metadata } from "next";
import Link from "next/link";
import telas from "../../telas.module.css";
import { Chaves } from "./chaves";

export const metadata: Metadata = {
  title: "Notificação · DotStudy",
};

export default function Page() {
  return (
    <>
      <Link href="/configuracoes" className={`ds-tp ${telas.migalha}`}>
        ‹ Configuração
      </Link>
      <h1 className={`ds-tp ${telas.tituloDaTela}`} style={{ color: "#fff" }}>
        Notificação
      </h1>
      <p className="ds-mu">Demonstração visual: as opções não são salvas e ainda não enviam notificações.</p>
      <Chaves />
    </>
  );
}
