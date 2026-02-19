const loadAggregate = require("../domain/loadAggregate");
const { saveEvent } = require("../domain/eventStore");

async function withdrawMoney(accountId, data) {
  const { amount, description, transactionId } = data;

  if (!amount || amount <= 0)
    throw { status: 400, message: "Invalid withdrawal amount" };

  if (!transactionId)
    throw { status: 400, message: "transactionId is required" };

  const account = await loadAggregate(accountId);

  if (account.status === "NOT_CREATED")
    throw { status: 404, message: "Account not found" };

  if (account.status === "CLOSED")
    throw { status: 409, message: "Account is closed" };

  if (account.balance < amount)
    throw { status: 409, message: "Insufficient funds" };

  if (account.processedTransactions.has(transactionId)) {
    return;
  }

  const event = {
    aggregate_id: accountId,
    aggregate_type: "BankAccount",
    event_type: "MoneyWithdrawn",
    event_data: {
      amount,
      description,
      transactionId,
    },
    event_number: account.version + 1,
  };

  await saveEvent(event);
}

module.exports = withdrawMoney;
