import { redirect } from "next/navigation";

// A entrada do site é o mapa. Quem não entrou, o mapa manda para o login.
// O índice de desenvolvimento mora em /dev.
export default function Page() {
  redirect("/mapa");
}
