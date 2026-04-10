const STOPWORDS = new Set([
  "the",
  "a",
  "an",
  "and",
  "or",
  "but",
  "if",
  "then",
  "else",
  "to",
  "of",
  "in",
  "on",
  "for",
  "with",
  "as",
  "at",
  "by",
  "from",
  "is",
  "are",
  "was",
  "were",
  "be",
  "been",
  "being",
  "it",
  "this",
  "that",
  "these",
  "those",
  "you",
  "your",
  "we",
  "our",
  "they",
  "their",
  "i",
  "me",
  "my",
  "not",
  "no",
  "yes",
  "can",
  "could",
  "should",
  "would",
  "will",
  "just",
  "so",
  "than",
  "too",
  "very",
]);

function normalizeWord(word) {
  return word.toLowerCase().replace(/[^a-z0-9']/g, "").replace(/^'+|'+$/g, "");
}

function extractWords(text) {
  return text
    .split(/\s+/)
    .map(normalizeWord)
    .filter(Boolean);
}

function wordCount(text) {
  return extractWords(text).length;
}

function paragraphCount(text) {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\n\s*\n+/).filter((p) => p.trim().length > 0).length;
}

function topKeywords(text, { limit = 10, minLen = 3 } = {}) {
  const counts = new Map();
  for (const w of extractWords(text)) {
    if (w.length < minLen) continue;
    if (STOPWORDS.has(w)) continue;
    counts.set(w, (counts.get(w) || 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([word]) => word);
}

module.exports = { wordCount, paragraphCount, topKeywords };

