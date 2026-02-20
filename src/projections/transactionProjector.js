const pool = require("../db/pool");

async function projectTransaction(event) {
  const { aggregate_id, event_type, event_data, timestamp } = event;

  if (event_type === "MoneyDeposited" || event_type === "MoneyWithdrawn") {
    await pool.query(
      `INSERT INTO transaction_history
       (transaction_id, account_id, type, amount, description, timestamp)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (transaction_id) DO NOTHING`,
      [
        event_data.transactionId,
        aggregate_id,
        event_type === "MoneyDeposited" ? "DEPOSIT" : "WITHDRAWAL",
        event_data.amount,
        event_data.description,
        timestamp,
      ]
    );
  }
}

module.exports = projectTransaction;
