"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { apagarToken } from "@/lib/api";

// Sair é uma rota, e não um botão, para caber nos dois menus como mais um link.
// Apaga o token e os dados do usuário guardados no navegador e volta para o login.
// O token continua válido na API até expirar: o MVP não tem lista de tokens revogados.
export default function Page() {
  const router = useRouter();

  useEffect(() => {
    apagarToken();
    router.replace("/login");
  }, [router]);

  return null;
}
