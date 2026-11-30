# DotStudy — Plano de Desenvolvimento de Pesquisa de Negócios

**Prazo do MVP:** 15/11/2026
**Feature freeze:** 01/11/2026 (nada novo entra depois disso, só correção)
**Responsável:** Gabrielly

---

- [x] **S1 · Analisar os concorrentes com método** — Duolingo, Mimo, Khan Academy, Brilliant. Para cada um, responder as mesmas cinco perguntas: como estrutura a progressão, como trata o erro, o que faz o usuário voltar, o que cobra, o que não faz.
- [ ] **S1 · Definir o público-alvo em uma frase** — Vestibulando? Universitário? Autodidata adulto? Muda tudo: linguagem, tamanho do nível, assunto da trilha. **DECISÃO** que trava com o orientador.
- [ ] **S2 · DECISÃO: escolher a matéria da trilha única** — Precisa ter fonte confiável farta e ordem natural de dificuldade. **Recomendação:** algo com progressão inequívoca (lógica de programação, fundamentos de estatística, gramática). Evitar assunto polêmico ou de fonte escassa.
- [ ] **S2 · Montar a whitelist de fontes** — Lista fechada e escrita de domínios permitidos. Cada um com uma linha justificando por que é confiável. Sem essa lista, "fontes confiáveis" é só uma promessa no resumo do TCC. _O seed já recusa fonte fora da lista de apps/api/prisma/conteudo/fontes-permitidas.json, que hoje tem só `pt.wikipedia.org` e `edu.br` como provisório. O docs/fontes-permitidas.md, com a justificativa de cada domínio, ainda não existe._
- [ ] **S3 · Definir os objetivos de aprendizagem dos 10 níveis** — Frases no formato "ao final deste nível, o usuário sabe X". É o esqueleto que a IA vai preencher.
- [ ] **S4 · Validar o conteúdo gerado pela IA** — Com a Adriana. Ler item por item: a informação está correta, a fonte confere, a questão tem gabarito único e defensável. **CRITÉRIO:** nada entra no banco sem aprovação assinada. _O formato do arquivo aprovado está em docs/formato-do-conteudo.md e o seed confere as regras F1 a F7 antes de gravar. O arquivo aprovado (`trilha.json`) ainda não existe._
- [ ] **S4 · Registrar a taxa de rejeição** — Quantos itens gerados foram reprovados e por qual motivo. É um dos resultados mais fortes do TCC.
- [ ] **S5 · Levantar a fundamentação teórica de gamificação** — Referências reais sobre progressão, recompensa e retenção. Sustenta a escolha de design na banca.
- [ ] **S8 · Definir as métricas de sucesso do MVP** — Percentual de usuários que completam o nível 1, que chegam ao 5, tempo médio por nível. Alinhar com a Adriana e o Caio o que será medido no betateste.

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
