/*
  Warnings:

  - Added the required column `cloudinaryAssetId` to the `Document` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Document" ADD COLUMN     "cloudinaryAssetId" TEXT NOT NULL;

-- CreateIndex
CREATE INDEX "Document_cloudinaryAssetId_idx" ON "Document"("cloudinaryAssetId");
