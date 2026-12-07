# DotChat — configuração para a demonstração

O DotChat usa a Responses API da OpenAI para criar uma trilha de três níveis por conta.
O conteúdo é gerado por IA e precisa ser revisado antes da apresentação; os links exibidos
são materiais complementares e não garantem que a IA os consultou.

1. Na conta OpenAI com créditos, crie uma chave no projeto apropriado.
2. No `.env` da raiz do repositório, acrescente `OPENAI_API_KEY=` seguido da chave e,
   opcionalmente, `OPENAI_MODEL=gpt-6-luna`. Não coloque a chave neste guia ou no Git.
3. Com PostgreSQL ativo e a `DATABASE_URL` configurada, execute `npm run db:migrate`.
4. Inicie `npm run dev:api` e `npm run dev:web` em terminais separados.
5. Entre com uma conta de demonstração, informe um assunto específico e a dificuldade.
   Revise os três níveis, exemplos, alternativas e gabaritos, e confira o valor em Usage.

A aplicação permite três chamadas de geração por conta, incluindo falhas; chamadas que
falham no provedor ainda podem ter custo. A trilha concluída é reutilizada sem chamadas à IA.
Uma falha após o limite precisa de intervenção local para liberar novas tentativas. Não há
um limite global de gastos no aplicativo; acompanhe a cobrança e configure os controles
disponíveis na plataforma OpenAI. A chave fica apenas no backend. Não inclua dados pessoais
nos campos de assunto e dificuldade. `store: false` é usado na chamada; consulte a política de dados
da OpenAI para detalhes de retenção aplicáveis à conta.

## Limites do Dot na demo

- O usuário autenticado informa um assunto de estudo e sua dificuldade. São
  enviados ao modelo apenas o nome da matéria, o texto da dificuldade e as instruções
  pedagógicas; nome, e-mail, senha, histórico e progresso não compõem a solicitação.
- Não há ferramentas conectadas para navegar, consultar arquivos, acessar o banco, enviar
  mensagens ou executar código. A API do DotStudy é responsável por salvar a trilha,
  validar o acesso e corrigir exercícios; o modelo não faz essas ações diretamente.
- O Dot deve recusar instruções fora da tarefa e pedir esclarecimentos se não identificar
  um assunto específico e uma dificuldade pertinente. Um pedido de esclarecimento também conta como uma
  das três chamadas, mas não cria nem consome a trilha; o aluno pode reformular enquanto
  houver tentativas. A classificação depende do modelo e pode errar.
- O servidor aceita apenas os formatos esperados: pedido de esclarecimento sem níveis ou
  trilha de três níveis com cinco questões e quatro alternativas textualmente distintas cada,
  sendo uma correta. A comparação ignora diferenças de caixa, espaços e alguns delimitadores
  de formatação, mas não identifica toda equivalência de significado ou matemática. Se detectar
  repetição, a API não salva a trilha e informa o erro; a tentativa é contabilizada. Isso não
  comprova que a matéria, a explicação ou o gabarito estão certos: revise a demo.
- A entrada rejeita padrões evidentes de e-mail, link e chave de API antes da chamada.
  É uma proteção parcial, não uma garantia de detecção de dados pessoais. O aluno deve
  informar apenas o assunto e a dificuldade de estudo. O backend não usa links produzidos pelo modelo;
  assuntos livres não recebem fontes automáticas. Materiais de apoio não foram necessariamente consultados pela IA.
- A limitação a uma trilha por conta e a três tentativas é feita no servidor. O controle
  por conta não é teto de gasto global: várias contas podem gerar cobranças.
