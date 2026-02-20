const pool = require("../db/pool");

async function projectAccountSummary(event) {
  try {
    const { aggregate_id, event_type, event_data, event_number } = event;

    console.log("Projecting:", event_type);

    switch (event_type) {
      case "AccountCreated":
        await pool.query(
          `INSERT INTO account_summaries 
           (account_id, owner_name, balance, currency, status, version)
           VALUES ($1, $2, $3, $4, $5, $6)
           ON CONFLICT (account_id) DO NOTHING`,
          [
            aggregate_id,
            event_data.ownerName,
            parseFloat(event_data.initialBalance),
            event_data.currency,
            "OPEN",
            event_number,
          ]
        );
        break;

      case "MoneyDeposited":
        await pool.query(
          `UPDATE account_summaries
           SET balance = balance + $1,
               version = $2
           WHERE account_id = $3`,
          [event_data.amount, event_number, aggregate_id]
        );
        break;

      case "MoneyWithdrawn":
        await pool.query(
          `UPDATE account_summaries
           SET balance = balance - $1,
               version = $2
           WHERE account_id = $3`,
          [event_data.amount, event_number, aggregate_id]
        );
        break;

      case "AccountClosed":
        await pool.query(
          `UPDATE account_summaries
           SET status = 'CLOSED',
               version = $1
           WHERE account_id = $2`,
          [event_number, aggregate_id]
        );
        break;
    }
  } catch (err) {
    console.error("Projection error:", err);
    throw err;
  }
}


module.exports = projectAccountSummary;
