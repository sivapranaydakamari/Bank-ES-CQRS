# Bank Account Management API (Event Sourcing + CQRS)

This project implements a fully containerized bank account management system using **Event Sourcing (ES)** and **Command Query Responsibility Segregation (CQRS)** in Node.js and PostgreSQL.

The system provides an auditable, scalable, and resilient architecture suitable for financial-grade applications.

---

## Tech Stack

- Node.js (Express)
- PostgreSQL
- Docker & Docker Compose
- UUID
- dotenv

---

## Architecture Overview

### Event Sourcing
All state changes are stored as immutable events in the `events` table.  
The current state of a bank account is reconstructed by replaying its event history.

### CQRS
- **Command Side (Write Model):**
  - Stores events in the event store
  - Validates business rules
- **Query Side (Read Model):**
  - Uses projections (`account_summaries`, `transaction_history`)
  - Optimized for fast reads

### Snapshots
A snapshot is automatically created after every 50 events per account to optimize aggregate loading.

---

## Running the Application

### Create Environment File

Copy:

```bash
cp .env.example .env
````

### Start Containers

```bash
docker-compose up --build
```

All services should become healthy within 3 minutes.

API will run on:

```
http://localhost:${API_PORT}
```

Health check:

```
GET /health
```

---

## Database Tables

* `events` → Immutable event store
* `snapshots` → Aggregate state snapshots
* `account_summaries` → Read model for account state
* `transaction_history` → Read model for transactions

---

## API Endpoints

### Command Endpoints

| Method | Endpoint                   |
| ------ | -------------------------- |
| POST   | /api/accounts              |
| POST   | /api/accounts/:id/deposit  |
| POST   | /api/accounts/:id/withdraw |
| POST   | /api/accounts/:id/close    |

All commands return `202 Accepted` on success.

---

### Query Endpoints

| Method | Endpoint                                |
| ------ | --------------------------------------- |
| GET    | /api/accounts/:id                       |
| GET    | /api/accounts/:id/events                |
| GET    | /api/accounts/:id/balance-at/:timestamp |
| GET    | /api/accounts/:id/transactions          |
| POST   | /api/projections/rebuild                |
| GET    | /api/projections/status                 |

---

## Business Rules

* Cannot withdraw more than current balance
* Cannot operate on closed accounts
* Account must have zero balance to close
* Commands are idempotent using `transactionId`
* Unique constraint on `(aggregate_id, event_number)`

---

## Projection Rebuild

To rebuild read models:

```
POST /api/projections/rebuild
```

This replays all events from the event store to regenerate projections.

---

## Snapshot Strategy

Snapshots are created automatically when:

```
event_number % 50 === 0
```

They store:

* Aggregate state
* Last processed event number

---

## Submission Files

* `docker-compose.yml`
* `Dockerfile`
* `.env.example`
* `submission.json`
* `seeds/` (schema)
* Full application source code

---
