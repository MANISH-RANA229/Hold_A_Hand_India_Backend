require("dotenv").config();
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");

const errorHandler = require("./middleware/errorHandler");

// Import routes
const healthRoutes = require("./routes/health.routes");
const authRoutes = require("./routes/auth.routes");

const app = express();

// --------------- Middleware ---------------
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV === "development") {
    app.use(morgan("dev"));
}

// --------------- Routes ---------------
app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);

// Root route
app.get("/", (_req, res) => {
    res.json({
        message: "Hold A Hand India API",
        version: "1.0.0",
        status: "running",
    });
});

// --------------- Error handling ---------------
app.use(errorHandler);

module.exports = app;
