-- CreateTable
CREATE TABLE "ajuste_passageiros" (
    "id" SERIAL NOT NULL,
    "organizar_carros_id" INTEGER NOT NULL,
    "quantidade_pessoas" INTEGER NOT NULL,
    "congregacao_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ajuste_passageiros_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "idx_ajuste_passageiro_organizar_carro_id" ON "ajuste_passageiros"("organizar_carros_id");

-- CreateIndex
CREATE INDEX "idx_ajuste_passageiro_congregacao_id" ON "ajuste_passageiros"("congregacao_id");

-- AddForeignKey
ALTER TABLE "ajuste_passageiros" ADD CONSTRAINT "fk_ajuste_passageiro_organizar_carro" FOREIGN KEY ("organizar_carros_id") REFERENCES "organizar_carros"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ajuste_passageiros" ADD CONSTRAINT "fk_ajuste_passageiro_congregacao" FOREIGN KEY ("congregacao_id") REFERENCES "congregacoes"("id") ON DELETE CASCADE ON UPDATE CASCADE;
