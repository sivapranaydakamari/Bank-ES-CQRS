const projectAccountSummary = require("./accountSummaryProjector");
const projectTransaction = require("./transactionProjector");

async function runProjections(event) {
  await projectAccountSummary(event);
  await projectTransaction(event);
}

module.exports = runProjections;
