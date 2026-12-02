"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { api, apagarToken, ErroDaApi, lerToken, salvarUsuario, type Usuario } from "@/lib/api";
import { imagem } from "@/lib/caminho";
import type { RespostaProgresso, Trilha } from "../../mapa/tipos";
import estilos from "./perfil.module.css";

interface ProgressoDaTrilha { titulo: string; feitos: number; total: number }

export function Perfil() {
  const router = useRouter();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [nome, setNome] = useState("");
  const [editando, setEditando] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [trilha, setTrilha] = useState<ProgressoDaTrilha | null>(null);
  const [estadoTrilha, setEstadoTrilha] = useState<"carregando" | "vazio" | "pronto" | "erro">("carregando");
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    if (!lerToken()) { router.replace("/login"); return; }
    let ativo = true;
    api<Usuario>("/me/profile").then((dados) => {
      if (!ativo) return;
      setUsuario(dados); setNome(dados.nome); salvarUsuario(dados); setErro("");
    }).catch((e: unknown) => {
      if (!ativo) return;
      if (e instanceof ErroDaApi && e.status === 401) { apagarToken(); router.replace("/login"); return; }
      setErro("Não foi possível carregar seu perfil. Tente novamente.");
    });
    api<{ trilha: Trilha | null }>("/me/dotchat").then(async (dados) => {
      if (!dados.trilha) { if (ativo) setEstadoTrilha("vazio"); return; }
      const progresso = await api<RespostaProgresso>("/me/progress");
      if (!ativo) return;
      setTrilha({ titulo: dados.trilha.titulo, feitos: progresso.niveis.filter((nivel) => nivel.estado === "concluido").length, total: progresso.niveis.length });
      setEstadoTrilha("pronto");
    }).catch((e: unknown) => {
      if (!ativo) return;
      if (e instanceof ErroDaApi && e.status === 401) { apagarToken(); router.replace("/login"); return; }
      setEstadoTrilha("erro");
    });
    return () => { ativo = false; };
  }, [router, tentativa]);

  function tentarNovamente() {
    setErro("");
    setEstadoTrilha("carregando");
    setTentativa((n) => n + 1);
  }

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!nome.trim()) { setErro("Informe seu nome."); return; }
    setErro(""); setMensagem(""); setSalvando(true);
    try {
      const atualizado = await api<Usuario>("/me/profile", { method: "PATCH", body: JSON.stringify({ nome }) });
      setUsuario(atualizado); setNome(atualizado.nome); salvarUsuario(atualizado); setEditando(false);
      setMensagem(process.env.NEXT_PUBLIC_DEMO === "true" ? "Nome alterado apenas nesta demonstração." : "Nome atualizado.");
    } catch (e) {
      if (e instanceof ErroDaApi && e.status === 401) { apagarToken(); router.replace("/login"); return; }
      setErro(e instanceof ErroDaApi && e.campos?.nome ? e.campos.nome : "Não foi possível salvar o nome. Tente novamente.");
    } finally { setSalvando(false); }
  }

  const percentual = trilha?.total ? Math.round((trilha.feitos / trilha.total) * 100) : 0;
  return (
    <div className={estilos.tela}>
      <section className={estilos.identidade}>
        <span className={estilos.avatar} role="img" aria-label="Imagem de perfil"><Image src={imagem("gato-sentado.svg")} alt="" width={252} height={292} unoptimized priority /></span>
        {usuario ? <>
          <h1 className={`ds-u ${estilos.nome}`}>{usuario.nome}</h1>
          <p className={`ds-mu ${estilos.email}`}>{usuario.email}</p>
          {editando ? <form className={estilos.formulario} onSubmit={salvar}>
            <label htmlFor="nome-perfil">Nome</label>
            <input id="nome-perfil" value={nome} onChange={(e) => setNome(e.target.value)} maxLength={80} required disabled={salvando} />
            <div className={estilos.acoes}><button className="ds-ama" disabled={salvando} type="submit">{salvando ? "Salvando..." : "Salvar"}</button><button className="ds-link" disabled={salvando} type="button" onClick={() => { setNome(usuario.nome); setErro(""); setEditando(false); }}>Cancelar</button></div>
          </form> : <button className="ds-link" type="button" onClick={() => { setMensagem(""); setEditando(true); }}>Editar nome</button>}
          {mensagem && <p role="status">{mensagem}</p>}
        </> : !erro && <p role="status">Carregando perfil...</p>}
        {erro && <div role="alert"><p>{erro}</p>{!usuario && <button type="button" className="ds-link" onClick={tentarNovamente}>Tentar novamente</button>}</div>}
        <div className={estilos.links}><Link href="/configuracoes" className="ds-am ds-link">Configurações ›</Link><Link href="/sair" className={`ds-am ${estilos.sair}`}>Sair</Link></div>
      </section>
      <section className={estilos.progressos} aria-labelledby="titulo-progressos">
        <h2 id="titulo-progressos" className="ds-tp">Minha trilha</h2>
        {estadoTrilha === "carregando" && <p role="status">Carregando progresso...</p>}
        {estadoTrilha === "vazio" && <p>Você ainda não criou uma trilha. <Link className="ds-link" href="/dotchat">Criar trilha</Link></p>}
        {estadoTrilha === "erro" && <div role="alert"><p>Não foi possível carregar o progresso.</p><button type="button" className="ds-link" disabled={editando} onClick={tentarNovamente}>Tentar novamente</button></div>}
        {estadoTrilha === "pronto" && trilha && <div className={estilos.grade}><Link href="/mapa" className={`ds-cartao ${estilos.cartao}`}><h3 className="ds-am">Trilha: {trilha.titulo}</h3><span className="ds-barra" role="progressbar" aria-label={`Progresso em ${trilha.titulo}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percentual}><span style={{ width: `${percentual}%` }} /></span><small className="ds-mu">{trilha.feitos} de {trilha.total} níveis · {percentual}%</small></Link></div>}
      </section>
    </div>
  );
}
