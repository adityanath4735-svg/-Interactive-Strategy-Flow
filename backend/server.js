const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const { env } = require("./config/env");
const { apiRouter } = require("./routes/api");

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: true,
    credentials: true,
  }),
);
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

app.get("/health", (_req, res) => res.json({ ok: true }));
app.use("/api", apiRouter);

app.use((err, _req, res, _next) => {
  if (err && err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({ error: "File too large (max 10MB)" });
  }
  const status = Number(err.status || 500);
  const message = err.message || "Internal Server Error";
  if (status >= 500) console.error(err);
  return res.status(status).json({ error: message });
});

app.listen(env.port, () => {
  console.log(`API listening on http://localhost:${env.port}`);
});

