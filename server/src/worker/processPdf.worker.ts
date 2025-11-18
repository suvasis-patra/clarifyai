import { Worker, Job } from "bullmq";
import { redisConnection } from "../api/lib/redisConn";

interface PdfJobData {
  docId: string;
  docUrl: string;
  userId: string;
}

export const pdfWorker = new Worker<PdfJobData>(
  "process-pdf",
  async (job: Job<PdfJobData>) => {
    console.log("📄 PDF Worker received job:", job.id);

    const { docId, docUrl, userId } = job.data;

    // TODO: process PDF (download → split → vectorize → upload chunks)

    // Example (you will replace this):
    await new Promise((res) => setTimeout(res, 2000));
    console.log(`✅ Finished processing: ${docId}`);

    return { status: "completed" };
  },
  { connection: redisConnection }
);

pdfWorker.on("completed", (job) => {
  console.log("🎉 Job completed:", job.id);
});

pdfWorker.on("failed", (job, err) => {
  console.error("❌ Job failed:", job?.id, err);
});
