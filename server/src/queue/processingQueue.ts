import { Queue } from "bullmq";
import { redisConnection } from "../api/lib/redisConn";

export const processingQueue = new Queue("process-pdf", {
  connection: redisConnection,
});
