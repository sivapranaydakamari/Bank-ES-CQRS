const pool = require("../db/pool");
const { v4: uuidv4 } = require("uuid");
const runProjections = require("../projections/projector");
const maybeCreateSnapshot = require("../utils/snapshotManager");


async function getEventsByAggregateId(aggregateId) {
  const result = await pool.query(
    "SELECT * FROM events WHERE aggregate_id = $1 ORDER BY event_number ASC",
    [aggregateId]
  );
  return result.rows;
}

async function saveEvent(event) {
  const result = await pool.query(
    `INSERT INTO events 
     (event_id, aggregate_id, aggregate_type, event_type, event_data, event_number)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [
      uuidv4(),
      event.aggregate_id,
      event.aggregate_type,
      event.event_type,
      event.event_data,
      event.event_number,
    ]
  );

  const savedEvent = result.rows[0];

  await runProjections(savedEvent);
  await maybeCreateSnapshot(savedEvent.aggregate_id);

}

module.exports = {
  getEventsByAggregateId,
  saveEvent,
};
