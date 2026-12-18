-- AlterTable
ALTER TABLE "congregacoes" ADD COLUMN     "complexo_id" INTEGER;

-- CreateIndex
CREATE INDEX "idx_congregacao_complexo_id" ON "congregacoes"("complexo_id");

-- AddForeignKey
ALTER TABLE "congregacoes" ADD CONSTRAINT "fk_congregacao_complexo" FOREIGN KEY ("complexo_id") REFERENCES "complexos"("id") ON DELETE SET NULL ON UPDATE CASCADE;
