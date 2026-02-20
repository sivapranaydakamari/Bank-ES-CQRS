const pool = require("../db/pool");
const runProjections = require("./projector");

async function rebuildProjections() {
  await pool.query("DELETE FROM account_summaries");
  await pool.query("DELETE FROM transaction_history");

  const result = await pool.query(
    "SELECT * FROM events ORDER BY timestamp ASC"
  );

  for (const event of result.rows) {
    await runProjections(event);
  }
}

module.exports = rebuildProjections;
