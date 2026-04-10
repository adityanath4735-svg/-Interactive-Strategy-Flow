const { getJob, getResult } = require("../services/jobsService");

async function getJobStatus(req, res, next) {
  try {
    const { jobId } = req.params;
    const job = await getJob(jobId);
    if (!job) return res.status(404).json({ error: "Job not found" });
    return res.json({ jobId: job.id, status: job.status, progress: job.progress });
  } catch (err) {
    return next(err);
  }
}

async function getJobResult(req, res, next) {
  try {
    const { jobId } = req.params;
    const job = await getJob(jobId);
    if (!job) return res.status(404).json({ error: "Job not found" });
    if (job.status !== "completed") {
      return res.status(409).json({ error: "Job not completed", status: job.status });
    }
    const result = await getResult(jobId);
    if (!result) return res.status(404).json({ error: "Result not found" });
    return res.json(result);
  } catch (err) {
    return next(err);
  }
}

module.exports = { getJobStatus, getJobResult };

