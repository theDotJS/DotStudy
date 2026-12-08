# Mockup: novo visual do DotStudy

Proposta de telas para o DotStudy, desenhada com o visual que o app já usa em `apps/web`:

- **Cores:** as de `rascunho.module.css` e `mapa.module.css`.
- **Fontes:** Ultra, Amatic SC e Saira.
- **Elementos visuais:** pílulas, moldura de linhas brancas e topo com "|||".
- **Imagens:** os gatos de `apps/web/public/rascunho/`.

Os dados são fictícios e vêm da demo: trilha "Python básico" e usuário "Granola".

**Isto não é código do app.** É um protótipo navegável para revisar o design antes de implementar.

## Como abrir

- **Pelo GitHub Pages, depois do merge na `main`:** `https://thedotjs.github.io/DotStudy/mockups/novo-visual/`
- **Localmente:** abra `mockups/novo-visual/index.html` no navegador. Não precisa de servidor.

O `index.html` lista todas as telas, separadas em **Mobile** (390 × 844) e **Desktop** (1280 × 800). Em todas as telas, o botão "Todas as telas" volta para a lista.

## Telas

| Grupo | Telas |
| --- | --- |
| Entrada | Landing page, Entrar, Cadastro |
| Estudo | Mapa da trilha, DotChat, Nível (conteúdo), Quiz, Resultado |
| Conteúdo e conta | Biblioteca, Apostila, Provas, Provas de Exatas, Perfil, Configurações, Notificações, Em construção, Menu |

As telas desktop têm o sufixo `D` no nome (`HojeD.html`). A landing desktop é a `Main.html`, que é responsiva.

**Telas interativas:**
- **Mapa da trilha:** clique num nível para abrir o balão.
- **Quiz:** as 5 questões da demo, com correção e explicação.
- **Notificações:** os botões ligam e desligam.

O mapa da trilha segue o mapa atual (`apps/web/src/app/mapa`): níveis com orelhas de gato, caminho de patinhas, balão "Começar", nota do nível e troféu no fim.

## Como as telas são geradas

As telas foram desenhadas numa ferramenta de design em canvas. Os arquivos-fonte estão em `fonte-canvas/` (formato `.dc.html`).

O `fonte-canvas/converter.mjs` transforma esses arquivos em HTML comum. Ele:
- troca as imagens hospedadas no canvas pelas de `apps/web/public/rascunho/`;
- troca os links `.dc.html` por `.html`.

As telas interativas usam o `dc-mini.js`, um interpretador pequeno das marcações do canvas (`{{valor}}`, `<sc-for>` e `<sc-if>`), sem dependências.

Para gerar de novo depois de editar um `.dc.html`, rode da raiz do repositório:

```bash
node mockups/novo-visual/fonte-canvas/converter.mjs mockups/novo-visual/fonte-canvas mockups/novo-visual
```

O conversor sobrescreve os `.html` gerados. O `index.html` e o `dc-mini.js` são escritos à mão e o conversor não mexe neles.
