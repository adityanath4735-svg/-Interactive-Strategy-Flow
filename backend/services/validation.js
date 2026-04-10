const { z } = require("zod");

const interestSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(200),
  selectedStepId: z.string().trim().min(1).max(100),
});

const uploadMetaSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(200),
});

module.exports = {
  interestSchema,
  uploadMetaSchema,
};

