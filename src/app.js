const express = require("express");
const commandRoutes = require("./routes/commandRoutes");
const queryRoutes = require("./routes/queryRoutes");

const app = express();
app.use(express.json());

app.get("/health", (req, res) => {
  res.status(200).json({ status: "OK" });
});

app.use("/api", commandRoutes);
app.use("/api", queryRoutes);

module.exports = app;
