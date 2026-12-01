"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Nivel } from "./nivel";

function Conteudo() {
  const id = useSearchParams().get("id");
  if (!id) return <p>Não foi informado um nível. <Link href="/mapa">Voltar ao mapa</Link></p>;
  return <Nivel key={id} id={id} />;
}

export function NivelEstatico() {
  return <Suspense fallback={<p role="status">Carregando o nível...</p>}><Conteudo /></Suspense>;
}
