"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { ErroDaApi, api, lerToken, salvarSessao, type RespostaDeSessao } from "@/lib/api";
import { imagem } from "@/lib/caminho";
import estilos from "./conta.module.css";

// Entrar e cadastro. Contrato: POST /auth/login e POST /auth/register devolvem { token, usuario }.

interface Campo {
  nome: "nome" | "email" | "senha";
  rotulo: string;
  tipo: string;
  autoComplete: string;
  placeholder: string;
  minLength?: number;
  maxLength?: number;
}

// Mesmos limites da API (apps/api/src/auth/politica.ts, decisão C2). Mudou lá, muda aqui.
// Só no cadastro: o login não diz nada sobre a senha, para não dar pista a quem tenta adivinhar.
const SENHA_TAMANHO_MINIMO = 8;
const SENHA_TAMANHO_MAXIMO = 128;

interface Props {
  modo: "login" | "cadastro";
}

const CAMPOS: Record<Props["modo"], Campo[]> = {
  login: [
    { nome: "email", rotulo: "E-mail", tipo: "email", autoComplete: "email", placeholder: "voce@email.com" },
    { nome: "senha", rotulo: "Senha", tipo: "password", autoComplete: "current-password", placeholder: "Sua senha" },
  ],
  cadastro: [
    { nome: "nome", rotulo: "Como quer ser chamado", tipo: "text", autoComplete: "name", placeholder: "Seu nome" },
    { nome: "email", rotulo: "E-mail", tipo: "email", autoComplete: "email", placeholder: "voce@email.com" },
    {
      nome: "senha",
      rotulo: "Senha",
      tipo: "password",
      autoComplete: "new-password",
      placeholder: `Mínimo de ${SENHA_TAMANHO_MINIMO} caracteres`,
      minLength: SENHA_TAMANHO_MINIMO,
      maxLength: SENHA_TAMANHO_MAXIMO,
    },
  ],
};

// A tela decide o texto pelo código do erro, nunca pela mensagem da API (contrato, seção 2).
function mensagemGeral(erro: unknown): string {
  if (!(erro instanceof ErroDaApi)) return "Algo deu errado. Tente de novo.";
  switch (erro.codigo) {
    case "CREDENCIAIS_INVALIDAS":
      return "E-mail ou senha incorretos.";
    case "TENTATIVAS_EXCEDIDAS":
      return "Muitas tentativas. Espere um pouco e tente de novo.";
    case "SEM_CONEXAO":
      return "Não foi possível falar com o servidor. Confira sua conexão.";
    default:
      return erro.campos ? "Confira os campos marcados." : "Algo deu errado. Tente de novo.";
  }
}

export function FormularioDeConta({ modo }: Props) {
  const router = useRouter();
  const [enviando, setEnviando] = useState(false);
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [errosPorCampo, setErrosPorCampo] = useState<Record<string, string>>({});
  const campos = CAMPOS[modo];
  const login = modo === "login";

  // Quem já entrou não precisa ver o formulário. Se o token estiver vencido, o mapa recebe 401,
  // apaga o token e manda de volta para cá, então não há laço.
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_DEMO !== "true" && lerToken()) router.replace("/mapa");
  }, [router]);

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const dados = Object.fromEntries(new FormData(evento.currentTarget));
    setEnviando(true);
    setErroGeral(null);
    setErrosPorCampo({});

    try {
      const sessao = await api<RespostaDeSessao>(login ? "/auth/login" : "/auth/register", {
        method: "POST",
        body: JSON.stringify(dados),
      });
      salvarSessao(sessao);
      // Conta nova ainda não tem trilha: o mapa percebe e manda para o DotChat.
      router.replace("/mapa");
    } catch (erro) {
      if (erro instanceof ErroDaApi && erro.codigo === "EMAIL_JA_CADASTRADO") {
        setErrosPorCampo({ email: "Este e-mail já tem conta. Entre com ele." });
      } else {
        if (erro instanceof ErroDaApi && erro.campos) setErrosPorCampo(erro.campos);
        setErroGeral(mensagemGeral(erro));
      }
      setEnviando(false);
    }
  }

  return (
    <div className={estilos.tela}>
      <div className={estilos.arte}>
        {login ? (
          <>
            <div className={estilos.circulo}>
              <Image src={imagem("gato-sentado.svg")} alt="O gato Dot sentado" width={252} height={292} unoptimized priority />
            </div>
            <p className={`ds-am ${estilos.frase}`}>O Dot guardou onde você parou.</p>
          </>
        ) : (
          <>
            <h1 className={`ds-u ${estilos.titulo}`}>Crie sua conta</h1>
            <p className={`ds-mu ${estilos.apoio}`}>
              Depois o Dot pergunta o que você quer estudar e monta uma trilha a partir da sua dificuldade.
            </p>
            <Image className={estilos.gatoEspiando} src={imagem("gato-espiando.svg")} alt="O gato Dot espiando" width={414} height={201} unoptimized />
          </>
        )}
      </div>

      <div className={estilos.coluna}>
        {login && <h1 className={`ds-u ${estilos.titulo}`}>Bem-vindo!</h1>}

        <form className={estilos.formulario} onSubmit={enviar}>
          {campos.map((campo) => {
            const erro = errosPorCampo[campo.nome];
            return (
              <div key={campo.nome} className="ds-campo">
                <label htmlFor={`campo-${campo.nome}`}>{campo.rotulo}</label>
                <input
                  id={`campo-${campo.nome}`}
                  name={campo.nome}
                  type={campo.tipo}
                  autoComplete={campo.autoComplete}
                  minLength={campo.minLength}
                  maxLength={campo.maxLength}
                  placeholder={campo.placeholder}
                  required
                  aria-invalid={erro ? true : undefined}
                  aria-describedby={erro ? `erro-${campo.nome}` : undefined}
                />
                {erro && (
                  <p id={`erro-${campo.nome}`} className="ds-erro">
                    {erro}
                  </p>
                )}
              </div>
            );
          })}

          {login && (
            <Link href="/em-construcao" className={`ds-link ${estilos.esqueci}`}>
              Esqueci minha senha
            </Link>
          )}

          <button type="submit" className={`ds-ama ${estilos.enviar}`} disabled={enviando}>
            {enviando ? "Aguarde..." : login ? "Entrar" : "Cadastrar"}
          </button>

          {erroGeral && (
            <p className={estilos.erroGeral} role="alert">
              {erroGeral}
            </p>
          )}
        </form>

        <p className={`ds-am ${estilos.ou}`}>{login ? "ou login com:" : "ou:"}</p>
        <div className={estilos.redes}>
          <Link href="/em-construcao" className={estilos.rede}>
            <b className={estilos.google} aria-hidden="true">
              G
            </b>
            Google
          </Link>
          <Link href="/em-construcao" className={estilos.rede}>
            <b className={estilos.facebook} aria-hidden="true">
              f
            </b>
            Facebook
          </Link>
        </div>

        <p className={`ds-mu ${estilos.troca}`}>
          {login ? "Ainda não tem conta? " : "Já tem conta? "}
          <Link href={login ? "/cadastro" : "/login"} className="ds-link">
            {login ? "Cadastre-se" : "Entrar"}
          </Link>
        </p>
      </div>
    </div>
  );
}
