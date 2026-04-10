const { query } = require("../config/db");

async function setJobStatus({ jobId, status, progress, error, attempt }) {
  const fields = [];
  const values = [];
  let idx = 1;

  if (status) {
    fields.push(`status = $${idx++}`);
    values.push(status);
  }
  if (typeof progress === "number") {
    fields.push(`progress = $${idx++}`);
    values.push(progress);
  }
  if (typeof attempt === "number") {
    fields.push(`attempt = $${idx++}`);
    values.push(attempt);
  }
  if (typeof error === "string" || error === null) {
    fields.push(`error = $${idx++}`);
    values.push(error);
  }

  if (fields.length === 0) return;

  values.push(jobId);
  await query(`update jobs set ${fields.join(", ")} where id = $${idx}`, values);
}

async function getJob(jobId) {
  const res = await query(`select id, status, progress, attempt, error from jobs where id = $1`, [
    jobId,
  ]);
  return res.rows[0] || null;
}

async function createResult({ jobId, wordCount, paragraphCount, keywords }) {
  await query(
    `insert into results (job_id, word_count, paragraph_count, keywords)
     values ($1, $2, $3, $4::jsonb)
     on conflict (job_id) do update set
       word_count = excluded.word_count,
       paragraph_count = excluded.paragraph_count,
       keywords = excluded.keywords`,
    [jobId, wordCount, paragraphCount, JSON.stringify(keywords)],
  );
}

async function getResult(jobId) {
  const res = await query(
    `select job_id as "jobId", word_count as "wordCount", paragraph_count as "paragraphCount", keywords as "topKeywords"
     from results where job_id = $1`,
    [jobId],
  );
  return res.rows[0] || null;
}

module.exports = {
  setJobStatus,
  getJob,
  createResult,
  getResult,
};

