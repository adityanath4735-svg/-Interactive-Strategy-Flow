const { Worker } = require("bullmq");
const path = require("node:path");

const { FILE_PROCESSING_QUEUE_NAME } = require("../config/queue");
const { createRedisConnection } = require("../config/redis");
const { query } = require("../config/db");
const { setJobStatus, createResult } = require("../services/jobsService");
const { extractTextFromFile } = require("../services/fileTextExtractionService");
const { wordCount, paragraphCount, topKeywords } = require("../services/textAnalysisService");

const connection = createRedisConnection();

async function fetchJobFile(jobId) {
  const res = await query(
    `select j.id as "jobId", f.file_path as "filePath", f.mime_type as "mimeType"
     from jobs j
     join files f on f.id = j.file_id
     where j.id = $1`,
    [jobId],
  );
  return res.rows[0] || null;
}

const worker = new Worker(
  FILE_PROCESSING_QUEUE_NAME,
  async (bullJob) => {
    const jobId = bullJob.data.jobId;
    const attempt = bullJob.attemptsMade + 1;

    await setJobStatus({ jobId, status: "processing", progress: 5, attempt, error: null });

    const jobFile = await fetchJobFile(jobId);
    if (!jobFile) throw new Error(`Job not found in DB: ${jobId}`);

    await setJobStatus({ jobId, progress: 15 });

    const absPath = path.isAbsolute(jobFile.filePath)
      ? jobFile.filePath
      : path.join(process.cwd(), jobFile.filePath);
    const text = await extractTextFromFile({ filePath: absPath, mimeType: jobFile.mimeType });

    await setJobStatus({ jobId, progress: 55 });

    const wc = wordCount(text);
    const pc = paragraphCount(text);
    const keywords = topKeywords(text, { limit: 10 });

    await setJobStatus({ jobId, progress: 85 });

    await createResult({ jobId, wordCount: wc, paragraphCount: pc, keywords });

    await setJobStatus({ jobId, status: "completed", progress: 100 });
    return { jobId, wordCount: wc };
  },
  {
    connection,
    concurrency: 4,
    lockDuration: 60_000,
  },
);

worker.on("failed", async (bullJob, err) => {
  if (!bullJob) return;
  const jobId = bullJob.data?.jobId;
  if (!jobId) return;

  const isFinalAttempt = bullJob.attemptsMade + 1 >= (bullJob.opts.attempts || 1);
  if (isFinalAttempt) {
    await setJobStatus({ jobId, status: "failed", error: err?.message || "Worker failed" });
  } else {
    await setJobStatus({ jobId, status: "pending", error: err?.message || "Retrying" });
  }
});

worker.on("completed", (bullJob) => {
  console.log("Completed", bullJob.id);
});

console.log("Worker started");

