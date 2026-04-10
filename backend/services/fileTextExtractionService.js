const fs = require("node:fs/promises");
const path = require("node:path");
const pdfParse = require("pdf-parse");

async function extractTextFromFile({ filePath, mimeType }) {
  if (mimeType === "text/plain") {
    return fs.readFile(filePath, "utf8");
  }
  if (mimeType === "application/pdf") {
    const data = await fs.readFile(filePath);
    const parsed = await pdfParse(data);
    return parsed.text || "";
  }

  const ext = path.extname(filePath).toLowerCase();
  if (ext === ".txt") return fs.readFile(filePath, "utf8");
  if (ext === ".pdf") {
    const data = await fs.readFile(filePath);
    const parsed = await pdfParse(data);
    return parsed.text || "";
  }

  throw new Error(`Unsupported file type: ${mimeType || ext || "unknown"}`);
}

module.exports = { extractTextFromFile };

