const { query } = require("../config/db");
const { interestSchema } = require("../services/validation");

async function postInterest(req, res, next) {
  try {
    const parsed = interestSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid payload", details: parsed.error.flatten() });
    }
    const { name, email, selectedStepId } = parsed.data;

    await query(
      `insert into interests (name, email, selected_step_id) values ($1, $2, $3)`,
      [name, email, selectedStepId],
    );

    return res.status(201).json({ ok: true });
  } catch (err) {
    return next(err);
  }
}

module.exports = { postInterest };

