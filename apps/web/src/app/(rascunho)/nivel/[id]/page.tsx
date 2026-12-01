import type { Metadata } from "next";
import { Nivel } from "./nivel";
import { NivelEstatico } from "./nivel-estatico";

// Tela de Nível, Exercício e Resultado do MVP. Contrato: GET /levels/:id e POST /levels/:id/submit.
export const metadata: Metadata = {
  title: "Nível · DotStudy",
};

export function generateStaticParams() {
  return ["1", "2", "3", "abrir"].map((id) => ({ id }));
}

export default async function Page({ params }: PageProps<"/nivel/[id]">) {
  const { id } = await params;
  return id === "abrir" ? <NivelEstatico /> : <Nivel id={id} />;
}
