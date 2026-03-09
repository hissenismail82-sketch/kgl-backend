require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Expose the views folder
app.use(express.static(path.join(__dirname, '../views')));

// Expose the images folder
app.use('/images', express.static(path.join(__dirname, '../images')));

// Routes
// Serve login page at root for convenience
app.use("/", require("./routes/authRoutes"));
// API endpoints should be namespaced under /api
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/produce", require("./routes/produceRoutes"));
app.use("/api/sales", require("./routes/salesRoutes"));
app.use("/api/reports", require("./routes/reportRoutes"));

// Global error handler for unhandled errors (returns JSON)
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

// Catch-all for 404 (returns JSON instead of default HTML)
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// DB Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => {
    console.error('MongoDB connection failed:', err);
    // Optionally exit or handle gracefully
  });

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));