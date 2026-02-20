const express = require("express");
const pool = require("../db/pool");
const rebuildProjections = require("../projections/rebuild");

const router = express.Router();

router.get("/accounts/:id", async (req, res) => {
  const result = await pool.query(
    "SELECT * FROM account_summaries WHERE account_id = $1",
    [req.params.id]
  );

  if (result.rows.length === 0)
    return res.status(404).json({ error: "Account not found" });

  const account = result.rows[0];

  res.json({
    accountId: account.account_id,
    ownerName: account.owner_name,
    balance: account.balance,
    currency: account.currency,
    status: account.status,
  });
});

router.get("/accounts/:id/transactions", async (req, res) => {
  const page = parseInt(req.query.page || 1);
  const pageSize = parseInt(req.query.pageSize || 10);
  const offset = (page - 1) * pageSize;

  const totalResult = await pool.query(
    "SELECT COUNT(*) FROM transaction_history WHERE account_id = $1",
    [req.params.id]
  );

  const totalCount = parseInt(totalResult.rows[0].count);
  const totalPages = Math.ceil(totalCount / pageSize);

  const itemsResult = await pool.query(
    `SELECT * FROM transaction_history
     WHERE account_id = $1
     ORDER BY timestamp DESC
     LIMIT $2 OFFSET $3`,
    [req.params.id, pageSize, offset]
  );

  res.json({
    currentPage: page,
    pageSize,
    totalPages,
    totalCount,
    items: itemsResult.rows,
  });
});

router.get("/accounts/:id/events", async (req, res) => {
  const result = await pool.query(
    `SELECT event_id, event_type, event_number, event_data, timestamp
     FROM events
     WHERE aggregate_id = $1
     ORDER BY event_number ASC`,
    [req.params.id]
  );

  res.json(
    result.rows.map(e => ({
      eventId: e.event_id,
      eventType: e.event_type,
      eventNumber: e.event_number,
      data: e.event_data,
      timestamp: e.timestamp,
    }))
  );
});

router.get("/accounts/:id/balance-at/:timestamp", async (req, res) => {
  const { id, timestamp } = req.params;

  const result = await pool.query(
    `SELECT * FROM events
     WHERE aggregate_id = $1
     AND timestamp <= $2
     ORDER BY event_number ASC`,
    [id, timestamp]
  );

  if (result.rows.length === 0)
    return res.status(404).json({ error: "No events found" });

  let balance = 0;

  for (const event of result.rows) {
    switch (event.event_type) {
      case "AccountCreated":
        balance = parseFloat(event.event_data.initialBalance);
        break;
      case "MoneyDeposited":
        balance += parseFloat(event.event_data.amount);
        break;
      case "MoneyWithdrawn":
        balance -= parseFloat(event.event_data.amount);
        break;
    }
  }

  res.json({
    accountId: id,
    balanceAt: balance,
    timestamp,
  });
});

router.post("/projections/rebuild", async (req, res) => {
  await rebuildProjections();
  res.status(202).json({
    message: "Projection rebuild initiated.",
  });
});

router.get("/projections/status", async (req, res) => {
  const totalEvents = await pool.query(
    "SELECT COUNT(*) FROM events"
  );

  const maxEvent = await pool.query(
    "SELECT MAX(event_number) FROM events"
  );

  const summaryVersion = await pool.query(
    "SELECT MAX(version) FROM account_summaries"
  );

  const lastProcessed =
    summaryVersion.rows[0].max || 0;

  const total =
    parseInt(totalEvents.rows[0].count);

  res.json({
    totalEventsInStore: total,
    projections: [
      {
        name: "AccountSummaries",
        lastProcessedEventNumberGlobal: lastProcessed,
        lag: total - lastProcessed,
      },
    ],
  });
});

module.exports = router;