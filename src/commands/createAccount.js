const loadAggregate = require("../domain/loadAggregate");
const { saveEvent } = require("../domain/eventStore");

async function createAccount(data) {
  const { accountId, ownerName, initialBalance, currency } = data;

  if (!accountId || !ownerName || !currency)
    throw { status: 400, message: "Missing required fields" };

  if (initialBalance < 0)
    throw { status: 400, message: "Initial balance cannot be negative" };

  const existing = await loadAggregate(accountId);

  if (existing.status !== "NOT_CREATED") {
    throw { status: 409, message: "Account already exists" };
  }

  const event = {
    aggregate_id: accountId,
    aggregate_type: "BankAccount",
    event_type: "AccountCreated",
    event_data: {
      ownerName,
      initialBalance,
      currency,
    },
    event_number: 1,
  };

  await saveEvent(event);
}

module.exports = createAccount;
