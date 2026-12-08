"use client";

import Link from "next/link";
import { useState } from "react";
import telas from "../../telas.module.css";
import estilos from "./exatas.module.css";

// Fora do MVP: assuntos e porcentagens são os de exemplo do rascunho. A busca filtra na própria tela.
const ASSUNTOS = [
  { nome: "Equações", progresso: 17 },
  { nome: "Trigonometria", progresso: 100 },
  { nome: "Ângulos", progresso: 0 },
  { nome: "Circunferência", progresso: 0 },
  { nome: "Sistemas", progresso: 0 },
  { nome: "MMC", progresso: 0 },
];

// "Ângulo" encontra "Ângulos" e "angulo" também.
function normalizar(texto: string) {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

function Situacao({ progresso }: { progresso: number }) {
  if (progresso === 100) return <span className={`ds-tag ${estilos.feito}`}>Concluído</span>;
  if (progresso > 0) return <span className={`ds-tag ${estilos.andamento}`}>{progresso}% · Continuar</span>;
  return <span className={`ds-tag ${estilos.novo}`}>Começar</span>;
}

export function Assuntos() {
  const [busca, setBusca] = useState("");
  const visiveis = ASSUNTOS.filter((assunto) => normalizar(assunto.nome).includes(normalizar(busca.trim())));

  return (
    <>
      <div className={estilos.cabecalho}>
        <div>
          <Link href="/provas" className={`ds-tp ${telas.migalha}`}>
            ‹ Provas
          </Link>
          <h1 className="ds-tp" style={{ fontSize: 52, color: "#fff" }}>
            Provas de Exatas
          </h1>
        </div>
        <form className={estilos.busca} role="search" onSubmit={(evento) => evento.preventDefault()}>
          <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
          <label htmlFor="busca-assunto" className="sr-only">
            Buscar assunto
          </label>
          <input
            id="busca-assunto"
            type="search"
            placeholder="Buscar assunto"
            value={busca}
            onChange={(evento) => setBusca(evento.target.value)}
          />
        </form>
      </div>

      {visiveis.length === 0 && <p className={`ds-mu ${estilos.vazio}`}>Nenhum assunto com esse nome.</p>}

      <ul className={`${telas.grade2} ${estilos.lista}`}>
        {visiveis.map((assunto) => (
          <li key={assunto.nome}>
            <Link href="/em-construcao" className={`ds-pil ${estilos.assunto}`}>
              <b>{assunto.nome}</b>
              <Situacao progresso={assunto.progresso} />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
