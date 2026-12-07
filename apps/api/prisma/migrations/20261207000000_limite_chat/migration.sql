CREATE TABLE "limites_chat" (
    "usuarioId" TEXT NOT NULL,
    "inicio" TIMESTAMP(3) NOT NULL,
    "mensagens" INTEGER NOT NULL,
    CONSTRAINT "limites_chat_pkey" PRIMARY KEY ("usuarioId"),
    CONSTRAINT "limites_chat_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
