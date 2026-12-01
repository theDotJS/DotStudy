"use client";

import Image from "next/image";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { lerUsuarioSalvo, type Usuario } from "@/lib/api";
import { imagem } from "@/lib/caminho";
import styles from "./mapa.module.css";

function nenhumaMudanca() {
  return () => {};
}

// Topo e menu lateral do rascunho. Hoje só o mapa usa; quando outra tela do MVP precisar,
// sobem para um layout comum.

interface PropsDoTopo {
  menuAberto: boolean;
  aoAlternarMenu: () => void;
}

export function Topo({ menuAberto, aoAlternarMenu }: PropsDoTopo) {
  const salvo = useSyncExternalStore(nenhumaMudanca, lerUsuarioSalvo, () => null);
  let nome = "Você";
  try {
    if (salvo) nome = (JSON.parse(salvo) as Usuario).nome || nome;
  } catch {
    // Valor corrompido no armazenamento: fica o texto padrão.
  }

  return (
    <header className={styles.topo}>
      <button
        type="button"
        className={styles.botaoMenu}
        aria-label="Abrir ou fechar o menu"
        aria-controls="menu-lateral"
        aria-expanded={menuAberto}
        onClick={aoAlternarMenu}
      >
        <i className="fa-solid fa-bars" aria-hidden="true" />
      </button>

      <Link href="/mapa" className={styles.logo} aria-label="DotStudy, ir para o mapa">
        <Image src={imagem("logo.svg")} alt="" width={742} height={172} unoptimized priority />
      </Link>

      <div className={styles.usuario}>
        <Image className={styles.gatoEspiando} src={imagem("gato-topo.svg")} alt="" width={295} height={128} unoptimized />
        <Link href="/perfil" className={styles.perfil}>
          <span className={styles.avatar} aria-hidden="true">
            {nome.charAt(0).toUpperCase()}
          </span>
          <span className={styles.nomeUsuario}>{nome}</span>
        </Link>
      </div>
    </header>
  );
}

// Mesma lista do menu "|||" das telas do rascunho (src/app/(rascunho)/casca.tsx).
// Histórico ainda não tem tela e cai em "em construção".
const ITENS_DO_MENU = [
  { href: "/mapa", icone: "fa-solid fa-house", rotulo: "Home", atual: true },
  { href: "/perfil", icone: "fa-regular fa-user", rotulo: "Perfil" },
  { href: "/dotchat", icone: "fa-solid fa-robot", rotulo: "DotChat" },
  { href: "/biblioteca", icone: "fa-solid fa-book-open", rotulo: "Biblioteca" },
  { href: "/provas", icone: "fa-regular fa-newspaper", rotulo: "Provas" },
  { href: "/em-construcao", icone: "fa-solid fa-clock-rotate-left", rotulo: "Histórico" },
  { href: "/configuracoes", icone: "fa-solid fa-gear", rotulo: "Configurações" },
  { href: "/sair", icone: "fa-solid fa-right-from-bracket", rotulo: "Sair" },
];

export function MenuLateral() {
  return (
    <nav className={styles.menuLateral} id="menu-lateral" aria-label="Menu principal">
      <ul>
        {ITENS_DO_MENU.map((item) => (
          <li key={item.rotulo} className={item.atual ? styles.atual : undefined}>
            <Link href={item.href} aria-current={item.atual ? "page" : undefined}>
              <i className={item.icone} aria-hidden="true" />
              {item.rotulo}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
