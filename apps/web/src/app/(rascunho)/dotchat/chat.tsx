"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { api, apagarToken, ErroDaApi, lerToken } from "@/lib/api";
import { imagem } from "@/lib/caminho";
import estilos from "./chat.module.css";

// DotChat: o Dot pergunta a matéria e a dificuldade e a API gera a trilha (POST /me/dotchat).
// Cada conta tem uma trilha só: se já existe, o chat mostra o atalho para o mapa.

type Trilha = { id: string; titulo: string };
const materias = [["trovadorismo", "Português: Trovadorismo"], ["python", "Programação: Python básico"], ["bhaskara", "Matemática: Bhaskara"], ["revolucao_industrial", "História: Revolução Industrial"]];
const DEMO = process.env.NEXT_PUBLIC_DEMO === "true";

export function Chat() {
  const router = useRouter();
  const [trilha, setTrilha] = useState<Trilha | null>(null);
  const [materia, setMateria] = useState("");
  const [etapa, setEtapa] = useState<"materia" | "dificuldade">("materia");
  const [dificuldade, setDificuldade] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const [falhaInicial, setFalhaInicial] = useState(false);
  const nomeDaMateria = materias.find(([valor]) => valor === materia)?.[1];

  useEffect(() => {
    if (!lerToken()) { router.replace("/login"); return; }
    let ativo = true;
    api<{ trilha: Trilha | null }>("/me/dotchat").then((resultado) => {
      if (ativo) { setTrilha(resultado.trilha); setCarregando(false); }
    }).catch((e: unknown) => {
      if (!ativo) return;
      if (e instanceof ErroDaApi && e.status === 401) { apagarToken(); router.replace("/login"); return; }
      setErro("Não consegui carregar o DotChat. Atualize a página para tentar novamente."); setFalhaInicial(true); setCarregando(false);
    });
    return () => { ativo = false; };
  }, [router]);

  async function enviar(evento: FormEvent) {
    evento.preventDefault();
    if (enviando) return;
    setErro(""); setEnviando(true);
    try {
      const resultado = await api<{ trilha: Trilha }>("/me/dotchat", { method: "POST", body: JSON.stringify({ materia, dificuldade }) });
      setTrilha(resultado.trilha);
    } catch (e) {
      if (e instanceof ErroDaApi && e.status === 401) { apagarToken(); router.replace("/login"); return; }
      if (e instanceof ErroDaApi && e.codigo === "TRILHA_EXISTENTE") { router.replace("/mapa"); return; }
      setErro(e instanceof ErroDaApi ? e.message : "Não consegui criar sua trilha. Tente novamente.");
    } finally { setEnviando(false); }
  }

  return (
    <div className={estilos.tela}>
      <section className={estilos.conversa} aria-labelledby="titulo-dotchat">
        <h1 id="titulo-dotchat" className={`ds-u ${estilos.titulo}`}>DotChat</h1>
        {DEMO && <p className={estilos.aviso}>Demonstração: respostas simuladas, sem conexão com IA.</p>}

        {carregando ? (
          <p className={estilos.dot} role="status">Carregando...</p>
        ) : falhaInicial ? (
          <p className={estilos.dot} role="alert">{erro}</p>
        ) : trilha ? (
          <>
            <p className={estilos.dot}>Sua trilha de {trilha.titulo} está pronta! Cada nível tem um texto curto e 5 questões.</p>
            <Link className={`ds-ama ${estilos.irParaTrilha}`} href="/mapa">Ir para minha trilha</Link>
          </>
        ) : (
          <>
            <p className={estilos.dot}>Oi! Vamos montar uma trilha de estudos para você. Qual matéria você quer estudar?</p>

            {etapa === "materia" ? (
              <form className={estilos.bloco} onSubmit={(e) => { e.preventDefault(); if (materia) setEtapa("dificuldade"); }}>
                <fieldset className={estilos.opcoes}>
                  <legend className="sr-only">Escolha a matéria</legend>
                  {materias.map(([valor, nome]) => (
                    <label key={valor} className={`${estilos.chip} ${materia === valor ? estilos.chipLigado : ""}`}>
                      <input type="radio" name="materia" value={valor} checked={materia === valor} onChange={() => setMateria(valor)} required />
                      {nome}
                    </label>
                  ))}
                </fieldset>
                <p className={estilos.aviso}>Nesta versão, você cria uma trilha em uma única matéria.</p>
                <button className="ds-ama" type="submit" disabled={!materia}>Continuar</button>
              </form>
            ) : (
              <>
                <p className={estilos.eu}>{nomeDaMateria}</p>
                <p className={estilos.dot}>Entendi! Qual é a sua dificuldade nessa matéria?</p>
                <form className={estilos.bloco} onSubmit={enviar}>
                  <div className="ds-campo">
                    <label htmlFor="dificuldade">Conte ao Dot</label>
                    <textarea id="dificuldade" value={dificuldade} onChange={(e) => setDificuldade(e.target.value)} minLength={5} maxLength={500} required disabled={enviando} placeholder="Por exemplo: tenho dificuldade de decorar fórmulas." />
                  </div>
                  <p className={estilos.aviso}>Descreva só sua dificuldade na matéria. {DEMO ? "Esta demonstração não envia sua resposta." : "Sua resposta será enviada à OpenAI; não inclua dados pessoais, links ou chaves."}</p>
                  {erro && <p className="ds-erro" role="alert">{erro}</p>}
                  <div className={estilos.botoes}>
                    <button className="ds-ama" disabled={enviando} type="submit">{enviando ? "Preparando sua trilha..." : "Criar minha trilha"}</button>
                    <button className={`ds-link ${estilos.voltar}`} disabled={enviando} type="button" onClick={() => { setErro(""); setEtapa("materia"); }}>Trocar matéria</button>
                  </div>
                  {enviando && <p className={estilos.aviso} role="status">Pode levar um instante. Não feche esta página.</p>}
                </form>
              </>
            )}
          </>
        )}
      </section>

      <aside className={estilos.lateral}>
        <h2 className="ds-tp">{trilha ? "Sua trilha" : "Como funciona"}</h2>
        {trilha ? (
          <div className={estilos.cartaoTrilha}>
            <b className="ds-u">{trilha.titulo}</b>
            <Link href="/mapa" className={`ds-am ${estilos.botaoEscuro}`}>Abrir o mapa</Link>
          </div>
        ) : (
          <ol className={estilos.passos}>
            <li>Escolha a matéria.</li>
            <li>Conte onde você trava.</li>
            <li>O Dot monta os níveis da sua trilha.</li>
          </ol>
        )}
        <p className={`ds-mu ${estilos.nota}`}>Há até três tentativas de geração, inclusive se o Dot pedir esclarecimentos.</p>
        <Image className={estilos.gato} src={imagem("gato-sentado.svg")} alt="" width={252} height={292} unoptimized />
      </aside>
    </div>
  );
}
