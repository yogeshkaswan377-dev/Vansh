import type { Request, Response, NextFunction } from "express";
import { CronService } from "../services/CronService.js";
import { env } from "../env.js";
import { AppError } from "../middleware/error.middleware.js";

export const CronController = {
  async validate(req: Request, res: Response, next: NextFunction) {
    try {
      const secret = req.headers["x-cron-secret"];
      if (typeof secret !== "string" || secret !== env.CRON_SECRET) {
        throw new AppError(401, "UNAUTHORIZED", "Invalid cron secret");
      }
      const result = await CronService.validateAllTrees();
      res.json({ success: true, data: result });
    } catch (e) {
      next(e);
    }
  },
};
