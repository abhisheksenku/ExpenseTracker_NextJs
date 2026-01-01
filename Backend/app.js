const express = require("express");
const cors = require("cors");
require("dotenv").config();
const cookieParser = require("cookie-parser");
const http = require("http");

const connectDB = require("./util/mongodb");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const expenseRoutes = require("./routes/expenseRoutes");
const premiumRoutes = require("./routes/premiumRoutes");
const { initializeSocket } = require("./socket"); // 👈 socket init

const app = express();

/* -------------------- MIDDLEWARE -------------------- */

app.use(
  cors({
    origin: [
      "http://localhost:3000", // Next.js frontend
      "http://localhost:5173", // old Vite frontend (optional)
    ],
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

/* -------------------- ROUTES -------------------- */

app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/premium", premiumRoutes);
/* -------------------- SERVER + SOCKET -------------------- */

const PORT = process.env.PORT || 5000;

// Create HTTP server from Express
const server = http.createServer(app);

connectDB()
  .then(() => {
    // 🔌 Attach Socket.IO to same server
    initializeSocket(server);

    server.listen(PORT, () => {
      console.log(`🚀 Server + Socket.IO running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ Database connection failed:", err);
  });
