import type { Request, Response, NextFunction } from "express";
import { InviteService } from "../services/InviteService.js";
import { AppError } from "../middleware/error.middleware.js";

export const InviteController = {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { role } = req.body as { role?: "editor" | "viewer" };
      const userId = req.user!.id;

      if (!role || !["editor", "viewer"].includes(role)) {
        throw new AppError(
          400,
          "VALIDATION_ERROR",
          "role must be 'editor' or 'viewer'",
        );
      }

      const result = await InviteService.createInvite({
        treeId: String(id),
        userId,
        role,
      });
      res.status(201).json({ success: true, data: result });
    } catch (e) {
      next(e);
    }
  },

  async validate(req: Request, res: Response, next: NextFunction) {
    try {
      const { token } = req.params;
      const result = await InviteService.validateInvite(String(token));
      res.json({ success: true, data: result });
    } catch (e) {
      next(e);
    }
  },

  async accept(req: Request, res: Response, next: NextFunction) {
    try {
      const { token } = req.params;
      const result = await InviteService.acceptInvite(
        String(token),
        req.user!.id,
      );
      res.json({ success: true, data: result });
    } catch (e) {
      next(e);
    }
  },
};
