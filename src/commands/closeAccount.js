const loadAggregate = require("../domain/loadAggregate");
const { saveEvent } = require("../domain/eventStore");

async function closeAccount(accountId, data) {
  const { reason } = data;

  const account = await loadAggregate(accountId);

  if (account.status === "NOT_CREATED")
    throw { status: 404, message: "Account not found" };

  if (account.status === "CLOSED")
    throw { status: 409, message: "Account already closed" };

  if (account.balance !== 0)
    throw { status: 409, message: "Account balance must be zero to close" };

  const event = {
    aggregate_id: accountId,
    aggregate_type: "BankAccount",
    event_type: "AccountClosed",
    event_data: {
      reason,
    },
    event_number: account.version + 1,
  };

  await saveEvent(event);
}

module.exports = closeAccount;
