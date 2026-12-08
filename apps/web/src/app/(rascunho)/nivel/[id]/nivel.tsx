"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ErroDaApi, api, apagarToken, lerToken } from "@/lib/api";
import { caminhoDoNivel, imagem } from "@/lib/caminho";
import estilos from "./nivel.module.css";
import { TextoDoNivel, limparCaracteresDeControle } from "./texto-do-nivel";
import type { NivelCompleto, ResultadoDaSubmissao } from "./tipos";
import { embaralharAlternativas } from "./embaralhar-alternativas";

// Fluxo: conteúdo → uma questão por vez → envio → resultado.
// A correção é só no servidor (RN-08 e RN-09): o navegador nunca sabe a resposta certa antes de enviar,
// por isso o "acertou/errou" aparece no fim, questão por questão, e não a cada questão.
type Etapa =
  | { tipo: "carregando" }
  | { tipo: "erro"; mensagem: string }
  | { tipo: "conteudo" }
  | { tipo: "questao"; indice: number }
  | { tipo: "corrigindo" }
  | { tipo: "resultado"; resultado: ResultadoDaSubmissao };

const LETRAS = ["A", "B", "C", "D", "E", "F"];

function mensagemDoErro(erro: unknown): string {
  if (erro instanceof ErroDaApi) {
    switch (erro.codigo) {
      case "NIVEL_BLOQUEADO":
        return "Este nível ainda está bloqueado. Conclua o anterior no mapa.";
      case "NIVEL_NAO_ENCONTRADO":
        return "Este nível não existe.";
      case "RESPOSTAS_INCOMPLETAS":
      case "RESPOSTAS_INVALIDAS":
        return "As respostas não chegaram completas. Responda de novo.";
      case "SEM_CONEXAO":
        return "Não foi possível falar com o servidor. Confira sua conexão e tente de novo.";
    }
  }
  return "Algo deu errado ao carregar o nível.";
}

function IconeCerto() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12l5 5 9-10" />
    </svg>
  );
}

function IconeErrado() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" aria-hidden="true">
      <path d="M7 7l10 10M17 7L7 17" />
    </svg>
  );
}

export function Nivel({ id }: { id: string }) {
  const router = useRouter();
  const [nivel, setNivel] = useState<NivelCompleto | null>(null);
  const [etapa, setEtapa] = useState<Etapa>({ tipo: "carregando" });
  const [respostas, setRespostas] = useState<Record<string, string>>({});

  // Cada etapa começa do topo: o conteúdo pode ser longo e a questão seguinte não pode abrir rolada.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [etapa]);

  useEffect(() => {
    // Sem token não há o que mostrar. Conveniência, não segurança: quem protege é a API.
    if (!lerToken()) {
      router.replace("/login");
      return;
    }
    let cancelado = false;
    api<NivelCompleto>(`/levels/${encodeURIComponent(id)}`)
      .then((dados) => {
        if (cancelado) return;
        setNivel(embaralharAlternativas(dados));
        setEtapa({ tipo: "conteudo" });
      })
      .catch((erro: unknown) => {
        if (cancelado) return;
        if (erro instanceof ErroDaApi && erro.status === 401) {
          apagarToken();
          router.replace("/login");
          return;
        }
        setEtapa({ tipo: "erro", mensagem: mensagemDoErro(erro) });
      });
    return () => {
      cancelado = true;
    };
  }, [id, router]);

  async function enviar(todas: Record<string, string>) {
    setEtapa({ tipo: "corrigindo" });
    try {
      const resultado = await api<ResultadoDaSubmissao>(`/levels/${encodeURIComponent(id)}/submit`, {
        method: "POST",
        body: JSON.stringify({
          respostas: Object.entries(todas).map(([questaoId, alternativaId]) => ({ questaoId, alternativaId })),
        }),
      });
      setEtapa({ tipo: "resultado", resultado });
    } catch (erro) {
      if (erro instanceof ErroDaApi && erro.status === 401) {
        apagarToken();
        router.replace("/login");
        return;
      }
      setEtapa({ tipo: "erro", mensagem: mensagemDoErro(erro) });
    }
  }

  function escolher(questaoId: string, alternativaId: string) {
    setRespostas((atuais) => ({ ...atuais, [questaoId]: alternativaId }));
  }

  function avancar(indice: number) {
    if (nivel && indice + 1 < nivel.questoes.length) {
      setEtapa({ tipo: "questao", indice: indice + 1 });
    } else {
      enviar(respostas);
    }
  }

  // RN-04: reprovar não bloqueia. Tentar de novo começa do zero, sem limite.
  function tentarDeNovo() {
    setRespostas({});
    setNivel((atual) => atual ? embaralharAlternativas(atual) : atual);
    setEtapa({ tipo: "questao", indice: 0 });
  }

  if (etapa.tipo === "carregando" || etapa.tipo === "corrigindo") {
    return (
      <p className={estilos.situacao} role="status">
        {etapa.tipo === "carregando" ? "Carregando o nível..." : "Corrigindo suas respostas..."}
      </p>
    );
  }

  if (etapa.tipo === "erro" || !nivel) {
    return (
      <div className={estilos.situacao} role="alert">
        <p>{etapa.tipo === "erro" ? etapa.mensagem : "Algo deu errado ao carregar o nível."}</p>
        <Link href="/mapa" className="ds-ama">
          Voltar ao mapa
        </Link>
      </div>
    );
  }

  const total = nivel.questoes.length;

  if (etapa.tipo === "conteudo") {
    return (
      <div className={estilos.duasColunas}>
        <article className={estilos.conteudo}>
          <Link href="/mapa" className={`ds-tp ${estilos.migalha}`}>
            ‹ Mapa · Nível {nivel.ordem}
          </Link>
          <h1 className={`ds-u ${estilos.tituloDoNivel}`}>{nivel.titulo}</h1>
          <div className={estilos.texto}>
            <TextoDoNivel conteudo={nivel.conteudo} />
          </div>
          {nivel.fontes.length > 0 && (
            <section className={estilos.fontes} aria-labelledby="titulo-fontes">
              <h2 id="titulo-fontes" className="ds-tp">
                Material de apoio
              </h2>
              <ul>
                {nivel.fontes.map((fonte) => (
                  <li key={fonte.url}>
                    {fonte.url.startsWith("https://") ? (
                      <a href={fonte.url} target="_blank" rel="noopener noreferrer" className="ds-link">
                        {fonte.titulo}
                      </a>
                    ) : (
                      fonte.titulo
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </article>
        <aside className={estilos.lateral}>
          <div className="ds-cartao">
            <p className="ds-tp" style={{ color: "#fff" }}>
              Neste nível
            </p>
            <ul className={estilos.resumo}>
              <li>Texto curto para ler</li>
              <li>{total} questões</li>
              <li>Acerte 70% para avançar</li>
            </ul>
          </div>
          <div className={estilos.dica}>
            <Image src={imagem("gato-topo.svg")} alt="" width={295} height={128} unoptimized />
            <span className="ds-mu">Dica do Dot: leia com calma. Você pode refazer o exercício quantas vezes quiser.</span>
          </div>
          <button type="button" className="ds-ama" onClick={() => setEtapa({ tipo: "questao", indice: 0 })}>
            Responder as {total} questões
          </button>
          <Link href="/dotchat" className={`ds-link ${estilos.linkPequeno}`}>
            Ver minha trilha no DotChat
          </Link>
        </aside>
      </div>
    );
  }

  if (etapa.tipo === "questao") {
    const questao = nivel.questoes[etapa.indice];
    const escolhida = respostas[questao.id];
    const ultima = etapa.indice + 1 === total;
    return (
      <div className={estilos.quiz}>
        <div className={estilos.progressoLinha}>
          <Link href="/mapa" className={estilos.sair} aria-label="Sair do exercício e voltar ao mapa">
            <i className="fa-solid fa-xmark" aria-hidden="true" />
          </Link>
          <span
            className="ds-barra"
            role="progressbar"
            aria-label="Progresso no exercício"
            aria-valuemin={1}
            aria-valuemax={total}
            aria-valuenow={etapa.indice + 1}
          >
            <span style={{ width: `${((etapa.indice + 1) / total) * 100}%` }} />
          </span>
          <span className={`ds-tp ${estilos.contador}`}>
            {etapa.indice + 1} de {total}
          </span>
        </div>
        <div className={estilos.duasColunas}>
          <section className={estilos.pergunta}>
            <p className="ds-tp">
              {nivel.titulo} · Questão {etapa.indice + 1}
            </p>
            <h1 className="sr-only">Questão {etapa.indice + 1}</h1>
            <div className={estilos.enunciado} id="enunciado">
              <TextoDoNivel conteudo={questao.enunciado} />
            </div>
            <p className={`ds-mu ${estilos.aviso}`}>A correção aparece no fim, depois da última questão.</p>
          </section>
          <section className={estilos.respostas}>
            <div className={estilos.alternativas} role="radiogroup" aria-label={`Alternativas da questão ${etapa.indice + 1}`}>
              {questao.alternativas.map((alternativa, i) => (
                <button
                  key={alternativa.id}
                  type="button"
                  role="radio"
                  aria-label={`${LETRAS[i] ?? i + 1}. ${limparCaracteresDeControle(alternativa.texto).replace(/`/g, "").replace(/\$/g, "")}`}
                  aria-checked={escolhida === alternativa.id}
                  className={`${estilos.alternativa} ${escolhida === alternativa.id ? estilos.escolhida : ""}`}
                  onClick={() => escolher(questao.id, alternativa.id)}
                >
                  <span className={estilos.letra}>{LETRAS[i] ?? i + 1}</span>
                  <span className={estilos.textoAlternativa}><TextoDoNivel conteudo={alternativa.texto} emBotao /></span>
                </button>
              ))}
            </div>
            <div className={estilos.navegacao}>
              {etapa.indice > 0 && (
                <button
                  type="button"
                  className={`ds-link ${estilos.anterior}`}
                  onClick={() => setEtapa({ tipo: "questao", indice: etapa.indice - 1 })}
                >
                  ‹ Questão anterior
                </button>
              )}
              <button type="button" className="ds-ama" disabled={!escolhida} onClick={() => avancar(etapa.indice)}>
                {ultima ? "Enviar respostas" : "Próxima questão"}
              </button>
            </div>
          </section>
        </div>
      </div>
    );
  }

  const { resultado } = etapa;
  const enunciado = (questaoId: string) => nivel.questoes.find((q) => q.id === questaoId)?.enunciado ?? "Questão";
  const proximo = resultado.proximoNivelLiberado;

  return (
    <div className={estilos.duasColunas}>
      <section className={estilos.placar}>
        <div className={estilos.cabecalhoResultado}>
          <Image
            className={estilos.gatoResultado}
            src={imagem(resultado.aprovado ? "gato-comemorando.svg" : "gato-chorando.svg")}
            alt={resultado.aprovado ? "Gato preto comemorando de braços para cima" : "Gato preto chorando"}
            width={330}
            height={390}
            unoptimized
            loading="eager"
          />
          <div>
            <p className="ds-tp">Nível {nivel.ordem}</p>
            <h1 className={`ds-u ${estilos.tituloResultado}`}>{resultado.aprovado ? "Nível concluído!" : "Buuuu! Errou!"}</h1>
            {!resultado.aprovado && (
              <p className="ds-mu">Precisa de {resultado.notaDeCorte}% para passar. Tente de novo quando quiser.</p>
            )}
          </div>
        </div>
        <div className={estilos.numeros}>
          <div className={estilos.numeroDestaque}>
            <span className="ds-u">{resultado.percentual}%</span>
            <small>
              {resultado.acertos} de {resultado.total} acertos
            </small>
          </div>
          <div className={estilos.numero}>
            <span className="ds-u">{resultado.notaDeCorte}%</span>
            <small className="ds-mu">nota de corte</small>
          </div>
        </div>
        <div className={estilos.acoesResultado}>
          {resultado.aprovado && proximo ? (
            <Link href={caminhoDoNivel(proximo.id)} className="ds-ama">
              Próximo nível
            </Link>
          ) : resultado.aprovado ? (
            <Link href="/mapa" className="ds-ama">
              Voltar ao mapa
            </Link>
          ) : (
            <button type="button" className="ds-ama" onClick={tentarDeNovo}>
              Tentar de novo
            </button>
          )}
        </div>
      </section>
      <section className={estilos.lateral}>
        <h2 className="ds-tp" style={{ color: "#fff" }}>
          Questão por questão
        </h2>
        <ul className={estilos.porQuestao}>
          {resultado.porQuestao.map((item, i) => (
            <li key={item.questaoId}>
              <span className={item.correta ? estilos.certo : estilos.errado} role="img" aria-label={item.correta ? "Acertou" : "Errou"}>
                {item.correta ? <IconeCerto /> : <IconeErrado />}
              </span>
              <div className={estilos.textoResultado}>
                <span>{i + 1}.</span> <TextoDoNivel conteudo={enunciado(item.questaoId)} />
              </div>
            </li>
          ))}
        </ul>
        <div className={estilos.botoesPequenos}>
          {resultado.aprovado ? (
            <button type="button" className="ds-pil" onClick={tentarDeNovo}>
              Refazer
            </button>
          ) : (
            <button type="button" className="ds-pil" onClick={() => setEtapa({ tipo: "conteudo" })}>
              Rever o conteúdo
            </button>
          )}
          <Link href="/mapa" className="ds-pil">
            Voltar ao mapa
          </Link>
        </div>
      </section>
    </div>
  );
}
