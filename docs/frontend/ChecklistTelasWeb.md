# DotStudy — Plano de Desenvolvimento de Telas Web

**Prazo do MVP:** 15/11/2026
**Feature freeze:** 01/11/2026 (nada novo entra depois disso, só correção)
**Responsável:** Alexandre

---

- [x] **S0 · Montar o ambiente** — Node, editor, Git funcionando. Conseguir clonar o repositório e rodar o projeto.
- [x] **S1 · Subir o Next.js e criar as rotas vazias** — `/login`, `/cadastro`, `/mapa`, `/nivel/[id]`. Páginas em branco com o nome escrito. Prova que a navegação funciona. _Superado: as quatro rotas existem e já têm a tela de verdade. O índice de desenvolvimento mora em `/dev`._
- [ ] **S2 · Traduzir o sistema de design para o Tailwind** — Cores e fontes da Lana configuradas no `tailwind.config`. A partir daqui, ninguém escreve código de cor solta. _Não seguido: o Tailwind está instalado, mas as cores vivem como variáveis CSS repetidas em `(rascunho)/rascunho.module.css` e `mapa/mapa.module.css`._
- [x] **S2 · Construir os componentes de base** — Botão, campo de texto, card, mensagem de erro. Um lugar só para cada, reutilizados em todas as telas.
- [x] **S3 · Telas de Login e Cadastro** — Com validação visual: campo vazio, e-mail inválido, senha curta, erro do servidor. _Feito em 30/10: formulario-de-conta.tsx. Senha curta é barrada no navegador antes de enviar._
- [x] **S3 · Ligar o login à API** — Enviar credenciais, guardar o token, redirecionar. Em par com o Pedro. _Feito em 30/10: inclui Sair no menu (/sair) e a mensagem de 429._
- [x] **S4 · Proteção de rota no frontend** — Quem não está logado e tenta abrir `/mapa` volta para `/login`. _Feito em 30/10: /mapa e /nivel/[id] mandam para /login; / manda para /mapa; /login com sessão manda para /mapa._
- [x] **S5 · Tela do Mapa de Níveis** — Renderiza os nós na trilha lendo o estado da API. Nó bloqueado não é clicável. _Feito em 28/10: mapa/mapa-de-niveis.tsx lê `GET /me/progress` numa chamada só; nó bloqueado nem vira botão (mapa/caminho.tsx)._
- [x] **S6 · Tela de Nível** — Exibe conteúdo e **a fonte com link visível**. Citar a origem não é detalhe: é o diferencial que o TCC defende. _Feito em 29/10: (rascunho)/nivel/[id]/nivel.tsx, seção "Fontes" com link abrindo em nova aba (só para `https://`)._
- [x] **S6 · Tela de Exercício** — Seleciona alternativa, envia, mostra o retorno do servidor. _Feito em 29/10: uma questão por tela; a última resposta envia tudo para `POST /levels/:id/submit` e mostra o placar do servidor._
- [x] **S7 · Tela de Resultado e retorno ao mapa** — Fecha o ciclo. **CRITÉRIO:** completar um nível e ver o próximo desbloquear na mesma sessão, sem recarregar na mão. _Conferido no navegador em 19/11: reprovar (1 de 5) oferece tentar de novo; aprovar (5 de 5) leva ao nível 2, e o mapa mostra "1 de 10" com o nível 2 disponível sem recarregar a página._
- [x] **S7 · Estados de carregamento e de erro em toda tela** — Nada de tela branca enquanto a API responde. Nada de travar quando ela falha. _Feito nas três telas que chamam a API: mapa (carregando, erro com "tentar de novo"), nível (carregando, corrigindo, erro) e login/cadastro (botão "Aguarde..."). Token expirado volta para `/login`. As outras telas do rascunho não chamam a API._
- [x] **S8 · Responsividade** — Mesmo código funcionando em 375px e em 1440px, usando os desenhos da Lana. _Conferido em 19/11 em 375px e 1440px (login, cadastro, mapa, nível, exercício, aprovado, reprovado, perfil): nenhuma rolagem lateral nem elemento vazando. A tela de aprovado sobrepunha o placar ao Voltar abaixo de ~820px; corrigido em nivel.module.css. Fidelidade aos desenhos da Lana não foi conferida._

---

## Calendário de Responsabilidades

| Semana | Datas       | Marco                                             |
| ------ | ----------- | ------------------------------------------------- |
| S0     | 24–30/08    | Setup: repositório, ambientes, decisões D1–D4     |
| S1     | 31/08–06/09 | Modelagem e protótipo                             |
| S2     | 07–13/09    | Fundação: banco no ar, primeira tela              |
| S3     | 14–20/09    | Autenticação funcionando ponta a ponta            |
| S4     | 21–27/09    | Conteúdo gerado e aprovado                        |
| S5     | 28/09–04/10 | Mapa de níveis navegável                          |
| S6     | 05–11/10    | Exercícios e correção                             |
| S7     | 12–18/10    | Progressão e desbloqueio (**MVP fecha aqui**)     |
| S8     | 19–25/10    | Responsivo, PWA, deploy público                   |
| S9     | 26/10–01/11 | Betateste com usuários reais. **Freeze em 01/11** |
| S10    | 02–08/11    | Correção de bugs e escrita da monografia          |
| —      | 09–15/11    | Entrega e ensaio de apresentação                  |
