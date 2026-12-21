import { Queue, Worker } from "bullmq";

const connection = {
  host: process.env.REDIS_HOST || "redis",
  port: Number(process.env.REDIS_PORT || 6379),
  password: process.env.REDIS_PASSWORD || undefined,
};

export const syncQueue = new Queue("mls-sync-queue", {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 2000,
    },
    removeOnComplete: 50,
    removeOnFail: false,
  },
});

export const syncWorker = new Worker(
  "mls-sync-queue",
  async (job) => {
    const url = process.env.RESO_API_BASE_URL;

    if (!url) {
      throw new Error("RESO API URL is missing");
    }

    console.log(
      new Date().toISOString(),
      "Sync attempt",
      job.attemptsMade + 1
    );

    const response = await fetch(url, {
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    console.log("RESO API request successful");
  },
  { connection }
);

syncWorker.on("failed", (job, error) => {
  console.log(
    new Date().toISOString(),
    "Sync failed:",
    error.message,
    "Attempt:",
    job?.attemptsMade
  );
});

syncWorker.on("error", (error) => {
  console.error("Worker error:", error.message);
});

syncQueue.on("error", (error) => {
  console.error("Queue error:", error.message);
});
