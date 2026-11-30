"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { api, apagarToken, ErroDaApi, lerToken } from "@/lib/api";
import estilos from "./chat.module.css";

type Trilha = { id: string; titulo: string };
const materias = [["trovadorismo", "Português: Trovadorismo"], ["python", "Programação: Python básico"], ["bhaskara", "Matemática: Bhaskara"], ["revolucao_industrial", "História: Revolução Industrial"]];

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

  return <div className={estilos.tela}>
    <Image className={estilos.gato} src={`${process.env.NEXT_PUBLIC_DEMO === "true" ? "/DotStudy/demo" : ""}/rascunho/gato-sentado.svg`} alt="" width={336} height={390} unoptimized />
    <div className={estilos.painel}>
      {process.env.NEXT_PUBLIC_DEMO === "true" && <p className={estilos.aviso}>Demonstração: respostas simuladas, sem conexão com IA.</p>}
      {carregando ? <p role="status">Carregando...</p> : trilha ? <div className={estilos.bloco}>
        <p>Sua trilha de {trilha.titulo} está pronta!</p><Link className={estilos.botao} href="/mapa">Ir para minha trilha</Link>
      </div> : falhaInicial ? <p role="alert">{erro}</p> : etapa === "materia" ? <form className={estilos.bloco} onSubmit={(e) => { e.preventDefault(); if (materia) setEtapa("dificuldade"); }}>
        <p className={estilos.fala}>Oi! Vamos montar uma trilha de estudos para você. Qual matéria você quer estudar?</p>
        <p className={estilos.aviso}>Nesta demonstração, você poderá criar uma trilha em uma única matéria.</p>
        <label htmlFor="materia">Escolha a matéria</label>
        <select id="materia" value={materia} onChange={(e) => setMateria(e.target.value)} required>
          <option value="">Escolha uma matéria</option>{materias.map(([valor, nome]) => <option key={valor} value={valor}>{nome}</option>)}
        </select>
        <button className={estilos.botao} type="submit">Continuar</button>
      </form> : <form className={estilos.bloco} onSubmit={enviar}>
        <p className={estilos.escolha}>Você escolheu: {materias.find(([valor]) => valor === materia)?.[1]}</p>
        <p className={estilos.fala}>Entendi! Qual é a sua dificuldade nessa matéria?</p>
        <label htmlFor="dificuldade">Conte ao Dot</label>
        <textarea id="dificuldade" value={dificuldade} onChange={(e) => setDificuldade(e.target.value)} minLength={5} maxLength={500} required disabled={enviando} placeholder="Por exemplo: tenho dificuldade de decorar fórmulas." />
        <p className={estilos.aviso}>Descreva só sua dificuldade na matéria. {process.env.NEXT_PUBLIC_DEMO === "true" ? "Esta demonstração não envia sua resposta." : "Sua resposta será enviada à OpenAI; não inclua dados pessoais, links ou chaves."}</p>
        <p className={estilos.aviso}>Há até três tentativas de geração, inclusive se o Dot pedir esclarecimentos.</p>
        {erro && <p role="alert">{erro}</p>}
        <button className={estilos.botao} disabled={enviando} type="submit">{enviando ? "Preparando sua trilha..." : "Criar minha trilha"}</button>
        <button className={estilos.voltar} disabled={enviando} type="button" onClick={() => { setErro(""); setEtapa("materia"); }}>Trocar matéria</button>
        {enviando && <p role="status">Pode levar um instante. Não feche esta página.</p>}
      </form>}
    </div>
  </div>;
}
