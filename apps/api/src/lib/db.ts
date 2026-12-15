import mongoose from "mongoose";
import { logger } from "./logger.js";
import { env } from "../env.js";

export async function connectDB(): Promise<void> {
  mongoose.set("strictQuery", true);

  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      await mongoose.connect(env.MONGODB_URI, {
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
      });
      logger.info("✅ MongoDB connected");
      return;
    } catch (err) {
      logger.error({ err, attempt }, "MongoDB connection attempt failed");
      if (attempt === 5) throw err;
      await new Promise((r) => setTimeout(r, 2000 * attempt));
    }
  }
}

export function getNativeDb() {
  const client = mongoose.connection.getClient();
  return client.db();
}