// Politica de senha e de sessao.
//
// PROVISORIO: os valores abaixo sao a hipotese do Pedro para destravar o login.
// Quem decide e o Gabriel, tarefa `S3 · Definir politica de senha e expiracao de sessao`
// (decisao C2 do contrato). Mudou aqui, muda tambem no docs/contrato-api.md.

// 8 caracteres e o minimo que a recomendacao NIST SP 800-63B aceita para senha escolhida pelo usuario.
export const SENHA_TAMANHO_MINIMO = 8;

// Teto existe para ninguem mandar 1 MB de senha e travar o servidor calculando hash.
export const SENHA_TAMANHO_MAXIMO = 128;

// Expiracao do token. Lido do .env (JWT_EXPIRACAO) para o Gabriel ajustar sem mexer em codigo.
export const EXPIRACAO_PADRAO = '7d';

// Limite de tentativas em POST /auth/login, por IP. Passou do limite, a API devolve
// 429 TENTATIVAS_EXCEDIDAS ate a janela fechar. Conta toda tentativa, certa ou errada.
// 5 por minuto nao atrapalha quem erra a senha uma ou duas vezes e trava quem testa senha em massa.
export const LOGIN_TENTATIVAS_POR_JANELA = 5;
export const LOGIN_JANELA_MS = 60_000;
