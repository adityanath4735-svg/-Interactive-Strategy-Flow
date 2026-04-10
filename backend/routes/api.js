const express = require("express");
const multer = require("multer");
const path = require("node:path");
const fs = require("node:fs");

const { env } = require("../config/env");
const { postInterest } = require("../controllers/interestController");
const { postUpload } = require("../controllers/uploadsController");
const { getJobStatus, getJobResult } = require("../controllers/jobsController");

const router = express.Router();

const uploadDirAbs = path.join(process.cwd(), env.uploadDir);
if (!fs.existsSync(uploadDirAbs)) fs.mkdirSync(uploadDirAbs, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDirAbs),
  filename: (_req, file, cb) => {
    const safeBase = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
    cb(null, `${Date.now()}-${safeBase}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: env.maxUploadBytes },
  fileFilter: (_req, file, cb) => {
    const ok =
      file.mimetype === "application/pdf" ||
      file.mimetype === "text/plain" ||
      file.originalname.toLowerCase().endsWith(".pdf") ||
      file.originalname.toLowerCase().endsWith(".txt");
    if (!ok) {
      const err = new Error("Only PDF and TXT files are allowed");
      err.status = 400;
      return cb(err);
    }
    return cb(null, true);
  },
});

router.post("/interest", postInterest);

router.post("/uploads", upload.single("file"), postUpload);

router.get("/jobs/:jobId", getJobStatus);
router.get("/jobs/:jobId/result", getJobResult);

module.exports = { apiRouter: router };

