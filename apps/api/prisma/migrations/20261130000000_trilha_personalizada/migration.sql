ALTER TABLE "trilhas" ADD COLUMN "usuarioId" TEXT;
CREATE UNIQUE INDEX "trilhas_usuarioId_key" ON "trilhas"("usuarioId");
ALTER TABLE "trilhas" ADD CONSTRAINT "trilhas_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;
CREATE TABLE "geracoes_trilha" (
  "usuarioId" TEXT NOT NULL,
  "tentativas" INTEGER NOT NULL DEFAULT 0,
  "emAndamento" BOOLEAN NOT NULL DEFAULT false,
  "reservaId" TEXT,
  "atualizadoEm" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "geracoes_trilha_pkey" PRIMARY KEY ("usuarioId")
);
ALTER TABLE "geracoes_trilha" ADD CONSTRAINT "geracoes_trilha_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;
