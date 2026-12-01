"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { api, lerToken, lerUsuarioSalvo, type Usuario } from "@/lib/api";
import { imagem } from "@/lib/caminho";
import type { RespostaProgresso, Trilha } from "../../mapa/tipos";
import estilos from "./perfil.module.css";

// Nome e e-mail vêm do login; o progresso da trilha vem da API (GET /me/progress e /me/dotchat).
// O resto (XP, posição, provas, apostila) é o exemplo do rascunho: a API não tem ranking nem provas,
// que estão fora do MVP.
const EXEMPLO = { nome: "Granolaweb324", email: "granola67676767@gmail.com" };
const EXEMPLOS_DE_PROGRESSO = [
  { titulo: "Provas: Exatas", progresso: 67 },
  { titulo: "Provas: Humanas", progresso: 10 },
];

interface ProgressoDaTrilha {
  titulo: string;
  feitos: number;
  total: number;
}

function nenhumaMudanca() {
  return () => {};
}

function Barra({ rotulo, progresso }: { rotulo: string; progresso: number }) {
  return (
    <span className="ds-barra" role="progressbar" aria-label={rotulo} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progresso}>
      <span style={{ width: `${progresso}%` }} />
    </span>
  );
}

export function Perfil() {
  const salvo = useSyncExternalStore(nenhumaMudanca, lerUsuarioSalvo, () => null);
  const [trilha, setTrilha] = useState<ProgressoDaTrilha | null>(null);

  let usuario: Pick<Usuario, "nome" | "email"> = EXEMPLO;
  try {
    if (salvo) usuario = JSON.parse(salvo) as Usuario;
  } catch {
    // Valor corrompido no armazenamento: fica o exemplo.
  }

  // Sem trilha, sem conexão ou sem login, o cartão da trilha simplesmente não aparece.
  useEffect(() => {
    if (!lerToken()) return;
    let ativo = true;
    Promise.all([api<RespostaProgresso>("/me/progress"), api<{ trilha: Trilha | null }>("/me/dotchat")])
      .then(([progresso, dados]) => {
        if (!ativo) return;
        setTrilha({
          titulo: dados.trilha?.titulo ?? "Sua trilha",
          feitos: progresso.niveis.filter((nivel) => nivel.estado === "concluido").length,
          total: progresso.niveis.length,
        });
      })
      .catch(() => {});
    return () => {
      ativo = false;
    };
  }, []);

  const percentualDaTrilha = trilha && trilha.total ? Math.round((trilha.feitos / trilha.total) * 100) : 0;

  return (
    <div className={estilos.tela}>
      <section className={estilos.identidade}>
        <span className={estilos.avatar} role="img" aria-label="Foto de perfil">
          <Image src={imagem("gato-sentado.svg")} alt="" width={252} height={292} unoptimized priority />
        </span>
        <h1 className={`ds-u ${estilos.nome}`}>{usuario.nome}</h1>
        <p className={`ds-mu ${estilos.email}`}>{usuario.email}</p>
        <span className={`ds-am ${estilos.xp}`}>1M xp · 1º lugar</span>
        <div className={estilos.links}>
          <Link href="/configuracoes" className="ds-am ds-link">
            Configurações ›
          </Link>
          <Link href="/sair" className={`ds-am ${estilos.sair}`}>
            Sair
          </Link>
        </div>
      </section>

      <section className={estilos.progressos} aria-labelledby="titulo-progressos">
        <h2 id="titulo-progressos" className="ds-tp">
          Progressos
        </h2>
        <div className={estilos.grade}>
          {trilha && (
            <Link href="/mapa" className={`ds-cartao ${estilos.cartao}`}>
              <h3 className="ds-am">Trilha: {trilha.titulo}</h3>
              <Barra rotulo={`Progresso em ${trilha.titulo}`} progresso={percentualDaTrilha} />
              <small className="ds-mu">
                {trilha.feitos} de {trilha.total} níveis · {percentualDaTrilha}%
              </small>
            </Link>
          )}
          {EXEMPLOS_DE_PROGRESSO.map((item) => (
            <div key={item.titulo} className={`ds-cartao ${estilos.cartao}`}>
              <h3 className="ds-am">{item.titulo}</h3>
              <Barra rotulo={`Progresso em ${item.titulo}`} progresso={item.progresso} />
              <small className="ds-mu">{item.progresso}%</small>
            </div>
          ))}
          <Link href="/biblioteca/matematica" className={`ds-cartao ${estilos.cartao} ${estilos.apostila}`}>
            <Image src={imagem("apostila-matematica.png")} alt="Capa da Apostila de Matemática" width={162} height={216} unoptimized />
            <div>
              <h3 className="ds-am">Apostila de Matemática</h3>
              <Barra rotulo="Progresso na Apostila de Matemática" progresso={57} />
              <small className="ds-mu">57%</small>
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}
