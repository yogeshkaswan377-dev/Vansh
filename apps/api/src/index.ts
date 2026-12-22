import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { pinoHttp } from "pino-http";
import { toNodeHandler } from "better-auth/node";
import mongoose from "mongoose";

import { env } from "./env.js";
import { logger } from "./lib/logger.js";
import { connectDB, getNativeDb } from "./lib/db.js";
import { createAuth } from "./lib/auth.js";
import { createAttachUser } from "./middleware/auth.middleware.js";
import { errorHandler } from "./middleware/error.middleware.js";
import { registerRoutes } from "./routes/index.js";

async function main() {
  await connectDB();

  const db = getNativeDb();

  // mongodb@6 (mongoose) Db vs mongodb@8 (better-auth) Db are structurally incompatible — safe cast
  const auth = createAuth(db as any);

  const app = express();

  app.set("trust proxy", env.NODE_ENV === "production" ? 2 : 1);

  app.use(helmet());
  app.use(
    cors({
      origin: env.CLIENT_ORIGIN,
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    }),
  );
  app.use(
    pinoHttp({
      logger,
      autoLogging: { ignore: (req) => req.url === "/health" },
    }),
  );

  app.get("/health", async (_req, res) => {
    try {
      await mongoose.connection.db!.admin().ping();
      res.status(200).json({ status: "ok", db: "connected" });
    } catch {
      res.status(503).json({ status: "error", db: "disconnected" });
    }
  });

  const authLimiter = rateLimit({
    windowMs: 60_000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      error: { code: "RATE_LIMITED", message: "Too many auth requests" },
    },
  });

  const apiLimiter = rateLimit({
    windowMs: 60_000,
    limit: 100,
    standardHeaders: true,
    legacyHeaders: false,
  });

  app.use("/api/auth", authLimiter);
  app.all("/api/auth/*splat", toNodeHandler(auth));

  app.use(express.json({ limit: "1mb" }));

  const attachUser = createAttachUser(auth);
  app.use("/api/v1", apiLimiter, attachUser);

  app.get("/api/v1/me", (req, res) => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: { code: "UNAUTHORIZED", message: "Not authenticated" },
      });
      return;
    }
    res.json({ success: true, data: { user: req.user } });
  });

  registerRoutes(app);

  app.use((_req, res) => {
    res.status(404).json({
      success: false,
      error: { code: "NOT_FOUND", message: "Route not found" },
    });
  });

  app.use(errorHandler);

  app.listen(env.PORT, () => {
    logger.info(`🚀 API running on http://localhost:${env.PORT}`);
    logger.info(`   Auth baseURL: ${env.BETTER_AUTH_URL}`);
    logger.info(`   Client origin: ${env.CLIENT_ORIGIN}`);
  });
}

main().catch((err) => {
  logger.error({ err }, "Fatal startup error");
  process.exit(1);
});
