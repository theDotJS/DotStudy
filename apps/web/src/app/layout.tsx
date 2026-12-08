import type { Metadata } from "next";
// Fontes e ícones vêm do node_modules, não de CDN: o projeto precisa compilar e abrir offline.
import "@fontsource/amatic-sc/400.css";
import "@fontsource/amatic-sc/700.css";
import "@fontsource/saira/400.css";
import "@fontsource/saira/500.css";
import "@fontsource/saira/600.css";
import "@fontsource/saira/700.css";
import "@fontsource/ultra/400.css";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "katex/dist/katex.min.css";
import "./globals.css";
import "./visual.css";

export const metadata: Metadata = {
  title: "DotStudy",
  description: "Saiba o que estudar hoje. Trilhas curtas por nível, montadas a partir da sua dificuldade.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-br" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}{process.env.NEXT_PUBLIC_DEMO === "true" && <div style={{position:"fixed",bottom:8,right:8,zIndex:9999,background:"#33261e",color:"#fff",padding:"6px 10px",borderRadius:6,fontSize:12}}>Demonstração · dados de exemplo</div>}</body>
    </html>
  );
}
