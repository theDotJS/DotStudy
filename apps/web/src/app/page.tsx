import Image from "next/image";
import Link from "next/link";
import { imagem } from "@/lib/caminho";
import { ACERTOS_PARA_PASSAR, NOTA_DE_CORTE, QUESTOES_POR_NIVEL } from "./mapa/regras";
import estilos from "./landing.module.css";

// Entrada do site para quem ainda não conhece o DotStudy. Quem já tem conta segue pelo "Entrar":
// o login manda para o mapa, e o mapa manda para o login se o token tiver vencido.
// A prévia usa os dados de exemplo da demonstração (trilha "Python básico").

const PASSOS = [
  {
    titulo: "Conte ao Dot",
    texto: "No DotChat você escolhe a matéria e diz onde trava. O Dot monta uma trilha a partir dessa dificuldade.",
  },
  {
    titulo: "Estude em níveis curtos",
    texto: `Cada nível tem um texto curto e ${QUESTOES_POR_NIVEL} questões. Com ${NOTA_DE_CORTE}% de acerto, o próximo nível abre.`,
  },
  {
    titulo: "Entenda o erro",
    texto: "Errou? Você vê em quais questões errou e pode refazer o nível na hora, sem limite de tentativas.",
  },
];

const PREVIA = [
  { titulo: "Primeiros passos", estado: "Concluído · 100%", feito: true },
  { titulo: "Entrada, conversão e decisões", estado: "Concluído · 100%", feito: true },
  { titulo: "Repetições e funções", estado: "Hoje", feito: false },
];

export default function Page() {
  return (
    <div className={estilos.pagina}>
      <header className={estilos.topo}>
        <div className={estilos.wrap}>
          <a href="#inicio" aria-label="DotStudy, início">
            <Image className={estilos.logo} src={imagem("logo.svg")} alt="" width={742} height={172} unoptimized priority />
          </a>
          <nav className={estilos.nav} aria-label="Seções">
            <a href="#previa">Prévia do app</a>
            <a href="#como-funciona">Como funciona</a>
            <Link href="/login" className={estilos.entrar}>
              Entrar
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <section id="inicio" className={`${estilos.wrap} ${estilos.hero}`}>
          <div className={estilos.heroTexto}>
            <h1 className={`ds-u ${estilos.heroTitulo}`}>
              Saiba o que estudar <span>hoje.</span>
            </h1>
            <p className={`ds-mu ${estilos.heroSub}`}>
              Pratique em sessões curtas, entenda seus erros e retome o que precisa de revisão antes da próxima
              avaliação.
            </p>
            <div className={estilos.acoes}>
              <Link href="/cadastro" className="ds-ama">
                Criar minha conta
              </Link>
              <a href="#previa" className={`ds-am ds-link ${estilos.linkGrande}`}>
                Ver a prévia
              </a>
            </div>
          </div>
          <div className={estilos.heroArte}>
            <div className={estilos.circulo}>
              <Image src={imagem("gato-sentado.svg")} alt="O gato Dot sentado" width={252} height={292} unoptimized priority />
            </div>
          </div>
        </section>

        <section id="previa" className={estilos.faixaEscura}>
          <div className={estilos.wrap}>
            <div className={estilos.cabecalhoSecao}>
              <h2 className={`ds-u ${estilos.tituloSecao}`}>Uma sessão com o Dot.</h2>
              <span className="ds-mu">Demonstração · dados fictícios</span>
            </div>
            <div className={estilos.previa}>
              <div className={estilos.recomendacao}>
                <span className="ds-am">Recomendação de hoje</span>
                <span className={estilos.recomendacaoOrdem}>Python básico · Nível 3</span>
                <h3 className="ds-u">Repetições e funções</h3>
                <p>Você acertou entrada e decisões. Agora o Dot quer ver se for e while já fazem sentido.</p>
                <Link href="/cadastro" className={`ds-am ${estilos.botaoEscuro}`}>
                  Começar sessão
                </Link>
              </div>
              <div className={estilos.trilha}>
                <span className="ds-am">Sua trilha</span>
                <ol>
                  {PREVIA.map((nivel, indice) => (
                    <li key={nivel.titulo}>
                      <span className={nivel.feito ? estilos.bolaFeita : estilos.bolaAtual}>{indice + 1}</span>
                      <span>
                        <b>{nivel.titulo}</b>
                        <small className={nivel.feito ? "ds-mu" : estilos.hoje}>{nivel.estado}</small>
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </section>

        <section id="como-funciona" className={`${estilos.wrap} ${estilos.como}`}>
          <h2 className={`ds-u ${estilos.tituloSecao}`}>Como funciona.</h2>
          <ol className={estilos.passos}>
            {PASSOS.map((passo, indice) => (
              <li key={passo.titulo} className={estilos.passo}>
                <span className={`ds-u ${estilos.numero}`}>{indice + 1}</span>
                <h3 className="ds-am">{passo.titulo}</h3>
                <p className="ds-mu">{passo.texto}</p>
              </li>
            ))}
          </ol>
          <p className={`ds-mu ${estilos.regra}`}>
            Acerte {ACERTOS_PARA_PASSAR} de {QUESTOES_POR_NIVEL} para avançar. Sua melhor nota fica guardada, mesmo se
            refizer.
          </p>
        </section>

        <section className={estilos.faixaTaupe}>
          <div className={`${estilos.wrap} ${estilos.dotchat}`}>
            <div className={estilos.dotchatTexto}>
              <h2 className={`ds-u ${estilos.tituloSecao}`}>Monte sua trilha com o Dot.</h2>
              <p>
                O DotChat conversa com você para descobrir a dificuldade real e transforma a resposta numa trilha de
                estudo.
              </p>
              <Link href="/cadastro" className="ds-ama">
                Começar pelo DotChat
              </Link>
            </div>
            <Image
              className={estilos.gatoEspiando}
              src={imagem("gato-espiando.svg")}
              alt="O gato Dot espiando"
              width={414}
              height={201}
              unoptimized
            />
          </div>
        </section>

        <section className={`${estilos.wrap} ${estilos.final}`}>
          <h2 className={`ds-u ${estilos.tituloSecao}`}>Sua primeira sessão leva poucos minutos.</h2>
          <Link href="/cadastro" className="ds-ama">
            Criar minha conta
          </Link>
          <Link href="/login" className={`ds-am ds-link ${estilos.linkGrande}`}>
            Já tenho conta
          </Link>
        </section>
      </main>

      <footer className={estilos.rodape}>
        <div className={`${estilos.wrap} ds-mu`}>
          <span>DotStudy</span>
          <span>Trilhas de estudo por nível</span>
        </div>
      </footer>
    </div>
  );
}
