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

## Publicação do chat de dúvidas

A API desta versão exige a migration `20261207000000_limite_chat`. Antes de disponibilizar
esta interface, aplique as migrations no banco correto e publique a API com este código;
confira a conexão, as variáveis de ambiente e a rota autenticada de mensagens. Em seguida,
publique a exportação estática integrada. O GitHub Pages pode publicar `app/` no merge da
`main`: combine a ordem dos deploys para não expor a interface antes da API.

No ambiente publicado, faça um teste com conta fictícia: entre, envie uma dúvida, faça uma
pergunta de sequência, confira o contador e peça algo fora de estudos. Confirme também a
resposta do limite por hora e os estados de erro. O filtro de assunto depende da IA e pode
falhar; respostas podem conter erros e devem ser avaliadas por quem conduz o piloto.

A cota é de 10 tentativas de conversa por conta por janela de 60 minutos e falhas do
provedor contam. A geração de trilhas mantém seu limite separado. Não há teto global de
gastos nem limite global de contas no aplicativo: antes de convidar pessoas, verifique
os controles de cobrança da OpenAI, acompanhe o consumo e escolha um grupo pequeno.
O histórico da conversa fica apenas na página, é enviado à OpenAI e se perde ao sair ou
atualizar. Os participantes não devem informar dados pessoais ou chaves.
