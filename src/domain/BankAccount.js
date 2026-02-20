class BankAccount {
  constructor() {
    this.id = null;
    this.ownerName = null;
    this.balance = 0;
    this.currency = null;
    this.status = "NOT_CREATED";
    this.version = 0;
    this.processedTransactions = new Set();
  }

  apply(event) {
    switch (event.event_type) {
      case "AccountCreated":
        this.id = event.aggregate_id;
        this.ownerName = event.event_data.ownerName;
        this.balance = parseFloat(event.event_data.initialBalance);
        this.currency = event.event_data.currency;
        this.status = "OPEN";
        break;

      case "MoneyDeposited":
        this.balance += parseFloat(event.event_data.amount);
        this.processedTransactions.add(event.event_data.transactionId);
        break;

      case "MoneyWithdrawn":
        this.balance -= parseFloat(event.event_data.amount);
        this.processedTransactions.add(event.event_data.transactionId);
        break;

      case "AccountClosed":
        this.status = "CLOSED";
        break;
    }

    this.version = event.event_number;
  }
}

module.exports = BankAccount;
