// Converte as telas .dc.html do canvas em HTML comum para mockups/novo-visual/.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join, basename } from "node:path";

const [, , origem, destino] = process.argv;
const IMG = "../../apps/web/public/rascunho/";
const BLOBS = {
  "861f05122f406e54f47fd98fb7606217": "logo.svg",
  "35c41f786c7b5b0f41965ecab66bbfc9": "gato-topo.svg",
  "9274ffcc753120f80216e8513b4668c9": "gato-espiando.svg",
  "5a0a327520b316fa4f13ed103e1138c3": "gato-sentado.svg",
  "b95717866a4452166518eb7873e47fe5": "apostila-matematica.png",
};

const entre = (txt, a, b) => {
  const i = txt.indexOf(a);
  const j = txt.indexOf(b, i + a.length);
  if (i < 0 || j < 0) throw new Error(`marcador não encontrado: ${a}`);
  return txt.slice(i + a.length, j);
};

for (const arq of readdirSync(origem).filter((f) => f.endsWith(".dc.html"))) {
  let src = readFileSync(join(origem, arq), "utf8");
  src = src.replace(/\/_blob\/([0-9a-f]{32})/g, (m, id) => {
    if (!BLOBS[id]) throw new Error(`imagem desconhecida ${id} em ${arq}`);
    return IMG + BLOBS[id];
  });
  src = src.replaceAll(".dc.html", ".html");

  const titulo = entre(src, "<title>", "</title>");
  const helmet = entre(src, "<helmet>", "</helmet>").trim();
  const corpo = entre(src, "</helmet>", "</x-dc>").trim();
  const logica = src.slice(src.indexOf(">", src.indexOf("data-dc-script")) + 1, src.lastIndexOf("</script>")).trim();
  const dinamico = corpo.includes("{{");
  const fixo = /^<div style="width:\d+px;height:\d+px/.test(corpo);

  const conteudo = dinamico
    ? `<div id="dc-raiz"></div>\n<template id="dc-molde">\n${corpo}\n</template>\n<script type="text/x-dc" id="dc-logica">\n${logica}\n</script>\n<script src="dc-mini.js"></script>`
    : corpo;

  const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${titulo} · Mockup DotStudy</title>
${helmet}
<style>
html{background:#1b130e}
.mk-moldura{display:flex;justify-content:center}
.mk-voltar{position:fixed;right:10px;bottom:10px;z-index:99;background:rgba(0,0,0,0.6);color:#fff;font:600 12px 'Saira',sans-serif;padding:7px 12px;border-radius:999px;text-decoration:none}
.mk-voltar:hover{color:#fcc626}
</style>
</head>
<body>
${fixo ? `<div class="mk-moldura">\n${conteudo}\n</div>` : conteudo}
<a class="mk-voltar" href="index.html">Todas as telas</a>
</body>
</html>
`;
  const saida = basename(arq, ".dc.html") + ".html";
  writeFileSync(join(destino, saida), html);
  console.log(`${saida}${dinamico ? " (interativa)" : ""}`);
}
