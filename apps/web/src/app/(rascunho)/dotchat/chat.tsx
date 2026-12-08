"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { api, apagarToken, ErroDaApi, lerToken } from "@/lib/api";
import { imagem } from "@/lib/caminho";
import { TextoDoNivel } from "../nivel/[id]/texto-do-nivel";
import estilos from "./chat.module.css";

// DotChat: o Dot pergunta a matéria e a dificuldade e a API gera a trilha (POST /me/dotchat).
// Cada conta tem uma trilha só: se já existe, o chat mostra o atalho para o mapa.

type Trilha = { id: string; titulo: string };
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
  const [mensagens, setMensagens] = useState<Array<{ papel: "usuario" | "dot"; texto: string }>>([]);
  const [pergunta, setPergunta] = useState("");
  const [enviandoChat, setEnviandoChat] = useState(false);
  const [erroChat, setErroChat] = useState("");
  const [restantes, setRestantes] = useState<number | null>(null);
  const historicoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const historico = historicoRef.current;
    if (historico) historico.scrollTop = historico.scrollHeight;
  }, [mensagens, enviandoChat, carregando]);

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

  async function enviarDuvida(evento: FormEvent) {
    evento.preventDefault();
    const texto = pergunta.trim();
    if (!texto || enviandoChat) return;
    setErroChat(""); setEnviandoChat(true);
    try {
      const resultado = await api<{ resposta: string; restantes: number }>("/me/dotchat/mensagens", {
        method: "POST", body: JSON.stringify({ mensagem: texto, historico: mensagens.slice(-8) }),
      });
      setMensagens(anteriores => [...anteriores, { papel: "usuario", texto }, { papel: "dot", texto: resultado.resposta }]);
      setPergunta(""); setRestantes(resultado.restantes);
    } catch (e) {
      if (e instanceof ErroDaApi && e.status === 401) { apagarToken(); router.replace("/login"); return; }
      setErroChat(e instanceof ErroDaApi ? e.message : "Não consegui responder. Tente novamente.");
    } finally { setEnviandoChat(false); }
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
              <form className={estilos.bloco} onSubmit={(e) => { e.preventDefault(); if (materia.trim().length >= 2) setEtapa("dificuldade"); }}>
                <div className="ds-campo">
                  <label htmlFor="materia">Assunto de estudo</label>
                  <input id="materia" value={materia} onChange={(e) => setMateria(e.target.value)} minLength={2} maxLength={120} required placeholder="Por exemplo: equações do segundo grau" />
                </div>
                <p className={estilos.aviso}>Escolha um assunto específico. Você pode criar uma trilha por conta. {DEMO ? "Esta demonstração não envia sua resposta." : "O assunto e a dificuldade serão enviados à OpenAI; não inclua dados pessoais, links ou chaves."}</p>
                <button className="ds-ama" type="submit" disabled={materia.trim().length < 2}>Continuar</button>
              </form>
            ) : (
              <>
                <p className={estilos.eu}>{materia.trim()}</p>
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
        {!carregando && !falhaInicial && (
          <section className={estilos.duvidas} aria-labelledby="titulo-duvidas">
            <h2 id="titulo-duvidas" className="ds-tp">Tire suas dúvidas</h2>
            <p className={estilos.aviso}>Pergunte sobre seus estudos. Até 10 mensagens por hora; tentativas com falha também contam. A conversa fica nesta página e é apagada ao sair ou atualizar. Não envie dados pessoais. {DEMO ? "A conversa com IA não está disponível na demonstração." : "Suas mensagens serão enviadas à OpenAI."}</p>
            <div ref={historicoRef} className={estilos.historico} aria-live="polite" aria-relevant="additions" tabIndex={0} aria-label="Conversa com o Dot">
              {mensagens.length === 0 && !enviandoChat && <p className={estilos.dot}>Oi! Pode me perguntar sobre o que você está estudando.</p>}
              {mensagens.map((item, indice) => <div key={indice} className={item.papel === "dot" ? estilos.dot : estilos.eu}><span className="sr-only">{item.papel === "dot" ? "Dot: " : "Você: "}</span>{item.papel === "dot" ? <div className={estilos.respostaFormatada}><TextoDoNivel conteudo={item.texto} /></div> : <span className={estilos.textoUsuario}>{item.texto}</span>}</div>)}
              {enviandoChat && <><p className={`${estilos.eu} ${estilos.textoUsuario}`}><span className="sr-only">Você: </span>{pergunta.trim()}</p><p className={estilos.dot} role="status">Dot está respondendo...</p></>}
            </div>
            <form className={estilos.compositor} onSubmit={enviarDuvida}>
              <label className="sr-only" htmlFor="pergunta-dot">Sua dúvida de estudo</label>
              <div className={estilos.linhaEnvio}>
                <textarea id="pergunta-dot" value={pergunta} onChange={e => setPergunta(e.target.value)} maxLength={1000} required disabled={enviandoChat || DEMO} rows={2} placeholder="Escreva sua dúvida para o Dot..." />
                <button className="ds-ama" type="submit" disabled={enviandoChat || DEMO || !pergunta.trim()}>{enviandoChat ? "Aguarde..." : "Enviar"}</button>
              </div>
              {restantes !== null && <p className={estilos.aviso}>Mensagens restantes nesta janela: {restantes}.</p>}
              {erroChat && <p className="ds-erro" role="alert">{erroChat}</p>}
            </form>
          </section>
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
