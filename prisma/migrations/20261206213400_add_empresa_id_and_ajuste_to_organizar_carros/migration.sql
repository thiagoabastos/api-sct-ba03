-- CreateEnum
CREATE TYPE "AjusteCarro" AS ENUM ('pegar', 'ira');

-- AlterTable
ALTER TABLE "organizar_carros" ADD COLUMN     "ajuste" "AjusteCarro",
ADD COLUMN     "empresa_id" INTEGER;

-- CreateIndex
CREATE INDEX "idx_organizar_carro_empresa_id" ON "organizar_carros"("empresa_id");

-- AddForeignKey
ALTER TABLE "organizar_carros" ADD CONSTRAINT "fk_organizar_carro_empresa" FOREIGN KEY ("empresa_id") REFERENCES "empresas"("id") ON DELETE SET NULL ON UPDATE CASCADE;
