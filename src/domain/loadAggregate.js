const BankAccount = require("./BankAccount");
const { getEventsByAggregateId } = require("./eventStore");

async function loadAggregate(accountId) {
  const events = await getEventsByAggregateId(accountId);

  const account = new BankAccount();

  for (const event of events) {
    account.apply(event);
  }

  return account;
}

module.exports = loadAggregate;
