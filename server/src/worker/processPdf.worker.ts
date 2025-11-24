import { Worker, Job } from "bullmq";
import { redisConnection } from "../api/lib/redisConn";
import { storeEmbeddings } from "./utils";
import { prisma } from "../api/lib/db";
import { DocumentStatus } from "@prisma/client";

interface PdfJobData {
  docId: string;
  cloudinaryPublicId: string;
  cloudinaryAssetId: string;
  userId: string;
}

export const pdfWorker = new Worker<PdfJobData>(
  "process-pdf",
  async (job: Job<PdfJobData>) => {
    console.log("📄 PDF Worker received job:", job.id);
    const { docId, cloudinaryPublicId, cloudinaryAssetId, userId } = job.data;

    const result = await storeEmbeddings(cloudinaryPublicId, cloudinaryAssetId);
    await prisma.document.update({
      where: { id: docId, userId },
      data: {
        status: result ? DocumentStatus.COMPLETED : DocumentStatus.FAILED,
      },
    });
    return result ? { success: true } : { success: false };
  },
  { connection: redisConnection }
);

pdfWorker.on("completed", (job) => {
  console.log("🎉 Job completed:", job.id);
});

pdfWorker.on("failed", (job, err) => {
  console.error("❌ Job failed:", job?.id, err);
});
