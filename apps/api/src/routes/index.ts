import type { Express } from "express";
import { treeRouter } from "./tree.routes.js";
import { invitesRouter } from "./invites.routes.js";
import { cronRouter } from "./cron.routes.js";

export function registerRoutes(app: Express): void {
  app.use("/api/v1/trees", treeRouter);
  app.use("/api/v1/invites", invitesRouter);
  app.use("/api/v1/cron", cronRouter);
}
