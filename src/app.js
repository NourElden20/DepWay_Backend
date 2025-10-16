const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

const authRoutes = require("./routes/auth.routes");


dotenv.config();

const app = express();

// 🧠 Middleware setup
app.use(cors());
app.use(express.json());

// 🔗 Routes
app.use("/api/auth", authRoutes);


// 🧩 Base route
app.get("/", (req, res) => {
  res.json({ message: "🚀 DevWay API is running..." });
});

// ❌ 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

module.exports = app;
