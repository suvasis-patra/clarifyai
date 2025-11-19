/*
  Warnings:

  - A unique constraint covering the columns `[cloudinaryAssetId]` on the table `Document` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Document_cloudinaryAssetId_key" ON "Document"("cloudinaryAssetId");
