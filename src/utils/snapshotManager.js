const pool = require("../db/pool");
const loadAggregate = require("../domain/loadAggregate");

async function maybeCreateSnapshot(accountId) {
  const result = await pool.query(
    "SELECT COUNT(*) FROM events WHERE aggregate_id = $1",
    [accountId]
  );

  const count = parseInt(result.rows[0].count);

  if (count % 50 !== 0) return;

  const aggregate = await loadAggregate(accountId);

  await pool.query(
    `INSERT INTO snapshots
     (aggregate_id, snapshot_data, last_event_number)
     VALUES ($1, $2, $3)
     ON CONFLICT (aggregate_id)
     DO UPDATE SET
       snapshot_data = $2,
       last_event_number = $3`,
    [
      accountId,
      aggregate,
      aggregate.version,
    ]
  );

  console.log("Snapshot created for:", accountId);
}

module.exports = maybeCreateSnapshot;
