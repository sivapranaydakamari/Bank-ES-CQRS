const express = require("express");
const createAccount = require("../commands/createAccount");
const depositMoney = require("../commands/depositMoney");
const withdrawMoney = require("../commands/withdrawMoney");
const closeAccount = require("../commands/closeAccount");


const router = express.Router();

router.post("/accounts", async (req, res) => {
  try {
    await createAccount(req.body);
    res.status(202).json({ message: "Account creation accepted" });
  } catch (err) {
    res.status(err.status || 500).json({
      error: err.message || "Internal server error",
    });
  }
});

router.post("/accounts/:id/deposit", async (req, res) => {
  try {
    await depositMoney(req.params.id, req.body);
    res.status(202).json({ message: "Deposit accepted" });
  } catch (err) {
    res.status(err.status || 500).json({
      error: err.message || "Internal server error",
    });
  }
});

router.post("/accounts/:id/withdraw", async (req, res) => {
  try {
    await withdrawMoney(req.params.id, req.body);
    res.status(202).json({ message: "Withdrawal accepted" });
  } catch (err) {
    res.status(err.status || 500).json({
      error: err.message || "Internal server error",
    });
  }
});

router.post("/accounts/:id/close", async (req, res) => {
  try {
    await closeAccount(req.params.id, req.body);
    res.status(202).json({ message: "Account closure accepted" });
  } catch (err) {
    res.status(err.status || 500).json({
      error: err.message || "Internal server error",
    });
  }
});

module.exports = router;
