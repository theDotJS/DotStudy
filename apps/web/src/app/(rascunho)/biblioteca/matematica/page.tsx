import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { imagem } from "@/lib/caminho";
import estilos from "./apostila.module.css";

export const metadata: Metadata = {
  title: "Apostila de Matemática · DotStudy",
};

// Fora do MVP: tela "Apostila" do rascunho, com o progresso e os capítulos de exemplo do desenho (57%).
const PROGRESSO = 57;
const CAPITULOS = [
  { nome: "Ângulos", estado: "feito" },
  { nome: "Equações", estado: "feito" },
  { nome: "Bhaskara", estado: "atual" },
  { nome: "Trigonometria", estado: "futuro" },
];

export default function Page() {
  return (
    <div className={estilos.tela}>
      <Image
        className={estilos.capa}
        src={imagem("apostila-matematica.png")}
        alt="Capa da Apostila de Matemática, 1º e 2º anos, alinhada à BNCC"
        width={387}
        height={516}
        priority
        unoptimized
      />
      <section className={estilos.conteudo}>
        <Link href="/biblioteca" className={`ds-tp ${estilos.migalha}`}>
          ‹ Biblioteca
        </Link>
        <h1 className={`ds-u ${estilos.titulo}`}>Apostila de Matemática</h1>
        <ol className={estilos.capitulos}>
          {CAPITULOS.map((capitulo, indice) => (
            <li key={capitulo.nome} className={estilos[capitulo.estado]}>
              <span className={estilos.numero}>{indice + 1}</span>
              {capitulo.estado === "atual" ? (
                <Link href="/em-construcao" className={estilos.atualLink}>
                  <b>{capitulo.nome}</b>
                  <span>Você parou aqui</span>
                </Link>
              ) : (
                capitulo.nome
              )}
            </li>
          ))}
        </ol>
        <div className={estilos.rodape}>
          <span className="ds-u">Progresso:</span>
          <span
            className={`ds-barra ${estilos.barra}`}
            role="progressbar"
            aria-label="Progresso na apostila"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={PROGRESSO}
          >
            <span style={{ width: `${PROGRESSO}%` }} />
          </span>
          <span className={`ds-tp ${estilos.percentual}`}>{PROGRESSO}%</span>
          <Link href="/em-construcao" className="ds-ama">
            Continuar
          </Link>
        </div>
      </section>
    </div>
  );
}
