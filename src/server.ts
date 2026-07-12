import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import helmet from "helmet";
import * as dotenv from "dotenv";
import authRoutes from "./routes/auth";
import dashboardRoutes from "./routes/dashboard";
import environmentalRoutes from "./routes/environmental";
import socialRoutes from "./routes/social";
import governanceRoutes from "./routes/governance";
import gamificationRoutes from "./routes/gamification";
import reportsRoutes from "./routes/reports";
import settingsRoutes from "./routes/settings";
import { initCronJobs } from "./jobs/cron";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || "http://localhost:3000";

// HTTP Security Hardening & CORS
app.use(helmet());
app.use(
  cors({
    origin: FRONTEND_ORIGIN,
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check
app.get("/health", (req: Request, res: Response) => {
  res.status(200).json({ status: "healthy", timestamp: new Date().toISOString() });
});

// Mounting Routes for both /api and /api/v1 to satisfy frontend and requirements
const mountRoutes = (prefix: string) => {
  app.use(`${prefix}/auth`, authRoutes);
  app.use(`${prefix}/dashboard`, dashboardRoutes);
  app.use(`${prefix}/environmental`, environmentalRoutes);
  app.use(`${prefix}/social`, socialRoutes);
  app.use(`${prefix}/governance`, governanceRoutes);
  app.use(`${prefix}/gamification`, gamificationRoutes);
  app.use(`${prefix}/reports`, reportsRoutes);
  app.use(`${prefix}/settings`, settingsRoutes);
};

mountRoutes("/api");
mountRoutes("/api/v1");

// Global 404 Route handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    error: {
      code: "NOT_FOUND",
      message: `Resource not found: ${req.method} ${req.url}`,
    },
  });
});

interface HttpError extends Error {
  status?: number;
  code?: string;
}

// Global Error Handler returning consistent error envelope
app.use((err: HttpError, req: Request, res: Response, next: NextFunction) => {
  console.error("Express Error Handler:", err);
  const status = err.status || 500;
  if (typeof next === "function") { /* no-op */ }
  return res.status(status).json({
    error: {
      code: err.code || "INTERNAL_SERVER_ERROR",
      message: err.message || "An unexpected error occurred on the server.",
    },
  });
});

// Start Cron Schedules
initCronJobs();

// Start Express Server
app.listen(PORT, () => {
  console.log(`=============================================`);
  console.log(`🌳 EcoSphere ESG Platform Backend running`);
  console.log(`🔌 Port: ${PORT}`);
  console.log(`🌐 Allowed CORS Origin: ${FRONTEND_ORIGIN}`);
  console.log(`=============================================`);
});
