// Na demonstração estática (GitHub Pages) o site mora em /DotStudy/demo; fora dela, na raiz.
// Imagens de public/ passam por aqui para funcionar nos dois casos.
export const BASE = process.env.NEXT_PUBLIC_DEMO === "true" ? "/DotStudy/demo" : process.env.NEXT_PUBLIC_ESTATICO === "true" ? "/DotStudy/app" : "";

export function caminhoDoNivel(id: string): string {
  return process.env.NEXT_PUBLIC_ESTATICO === "true" ? `/nivel/abrir/?id=${encodeURIComponent(id)}` : `/nivel/${encodeURIComponent(id)}`;
}

export function imagem(nome: string): string {
  return `${BASE}/rascunho/${nome}`;
}
