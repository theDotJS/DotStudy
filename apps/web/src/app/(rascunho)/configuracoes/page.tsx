import type { Metadata } from "next";
import Link from "next/link";
import estilos from "../telas.module.css";

export const metadata: Metadata = {
  title: "Configuração · DotStudy",
};

// Fora do MVP: navegação do rascunho. Só Notificação tem tela desenhada.
const OPCOES = [
  { rotulo: "Notificação", href: "/configuracoes/notificacoes", icone: "fa-regular fa-bell" },
  { rotulo: "Privacidade (em breve)", href: "/em-construcao" },
  { rotulo: "Armazenamento (em breve)", href: "/em-construcao" },
  { rotulo: "Ajuda (em breve)", href: "/em-construcao", icone: "fa-solid fa-question" },
  { rotulo: "Segurança (em breve)", href: "/em-construcao" },
];

export default function Page() {
  return (
    <>
      <h1 className={`ds-tp ${estilos.tituloDaTela}`}>Configuração</h1>
      <nav aria-label="Configurações" className={estilos.grade2}>
        {OPCOES.map((opcao) => (
          <Link key={opcao.rotulo} href={opcao.href} className={`ds-pil ${estilos.pilulaMedia}`}>
            {opcao.rotulo}
            {opcao.icone && <i className={opcao.icone} aria-hidden="true" />}
          </Link>
        ))}
      </nav>
    </>
  );
}
