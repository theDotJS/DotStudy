# Aplicação estática conectada à API

A versão integrada é publicada em `/DotStudy/app/`; `/DotStudy/demo/` continua
sendo a demonstração simulada. A API deve permitir a origem `https://thedotjs.github.io`
em `CORS_ORIGIN` e servir HTTPS. Nunca inclua a chave OpenAI no frontend.

Para gerar a versão integrada no PowerShell, com dependências instaladas:

```powershell
$env:NEXT_PUBLIC_ESTATICO = "true"
$env:NEXT_PUBLIC_API_URL = "https://dotstudy-api.onrender.com"
Remove-Item Env:NEXT_PUBLIC_DEMO -ErrorAction SilentlyContinue
npm --prefix apps/web run build
```

Substitua o conteúdo de `app/` pelo conteúdo de `apps/web/out/`, revise e envie
as alterações para a branch de publicação do GitHub Pages. Níveis reais usam
`/nivel/abrir/?id=...` porque o Pages não renderiza rotas dinâmicas no servidor.
Teste cadastro, login, geração, mapa, nível e persistência com a API publicada.
As gerações utilizam créditos reais e estão sujeitas ao limite do projeto OpenAI.
