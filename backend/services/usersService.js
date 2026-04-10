const { query } = require("../config/db");

async function getOrCreateUserByEmail({ name, email }) {
  const existing = await query(`select id, name, email from users where email = $1`, [
    email,
  ]);
  if (existing.rows[0]) return existing.rows[0];

  const created = await query(
    `insert into users (name, email) values ($1, $2) returning id, name, email`,
    [name, email],
  );
  return created.rows[0];
}

module.exports = { getOrCreateUserByEmail };

