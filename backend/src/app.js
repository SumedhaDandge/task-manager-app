import express from "express";
import cors from "cors";
import logger from "./utils/logger.js";

import authRoutes from "./routes/authRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";

const app = express();

app.use(cors());
app.use(express.json());

// Logger middleware
app.use((req, res, next) => {
  logger.info(`HTTP ${req.method} ${req.originalUrl}`);
  next();
});

// Routes
app.use("/auth", authRoutes);
app.use("/tasks", taskRoutes);

export default app;