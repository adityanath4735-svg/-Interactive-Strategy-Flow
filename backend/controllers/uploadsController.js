const path = require("node:path");
const crypto = require("node:crypto");

const { env } = require("../config/env");
const { query } = require("../config/db");
const { fileProcessingQueue } = require("../config/queue");
const { uploadMetaSchema } = require("../services/validation");
const { getOrCreateUserByEmail } = require("../services/usersService");

async function postUpload(req, res, next) {
  try {
    const parsed = uploadMetaSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid payload", details: parsed.error.flatten() });
    }
    if (!req.file) {
      return res.status(400).json({ error: "Missing file" });
    }

    const { name, email } = parsed.data;
    const user = await getOrCreateUserByEmail({ name, email });

    const relativePath = path.relative(process.cwd(), req.file.path);
    const fileInsert = await query(
      `insert into files (user_id, file_path, original_name, mime_type)
       values ($1, $2, $3, $4)
       returning id`,
      [user.id, relativePath, req.file.originalname, req.file.mimetype],
    );
    const fileId = fileInsert.rows[0].id;

    const jobId = crypto.randomUUID();
    await query(`insert into jobs (id, file_id, status, progress) values ($1, $2, 'pending', 0)`, [
      jobId,
      fileId,
    ]);

    await fileProcessingQueue.add(
      "process-file",
      { jobId },
      {
        jobId,
      },
    );

    return res.status(202).json({ jobId });
  } catch (err) {
    if (err && err.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({ error: `File too large (max ${env.maxUploadBytes} bytes)` });
    }
    return next(err);
  }
}

module.exports = { postUpload };

