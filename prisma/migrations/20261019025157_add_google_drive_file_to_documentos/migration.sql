-- AlterTable
ALTER TABLE "documentos" ADD COLUMN     "google_drive_file_id" UUID;

-- AddForeignKey
ALTER TABLE "documentos" ADD CONSTRAINT "documentos_google_drive_file_id_fkey" FOREIGN KEY ("google_drive_file_id") REFERENCES "google_drive"("id") ON DELETE SET NULL ON UPDATE CASCADE;
