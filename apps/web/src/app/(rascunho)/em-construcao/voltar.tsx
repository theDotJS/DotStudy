"use client";

import { useRouter } from "next/navigation";

export function Voltar() {
  const router = useRouter();
  function voltar() {
    let anterior: string | null = null;
    try { anterior = sessionStorage.getItem("dotstudy.ultima-pagina"); } catch { /* usa o mapa */ }
    router.push(anterior && anterior.startsWith("/") && !anterior.startsWith("//") && anterior.replace(/\/+$/, "") !== "/em-construcao" ? anterior : "/mapa");
  }
  return <button type="button" className="ds-ama" onClick={voltar}>Voltar</button>;
}
