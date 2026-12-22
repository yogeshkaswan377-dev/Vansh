import type { Request, Response, NextFunction } from "express";
import { PhotoService } from "../services/PhotoService.js";
import { AppError } from "../middleware/error.middleware.js";

export const PhotoController = {
  async upload(req: Request, res: Response, next: NextFunction) {
    try {
      const { id, pid } = req.params;
      if (!req.file) {
        throw new AppError(
          400,
          "VALIDATION_ERROR",
          "No file uploaded (field name: 'photo')",
        );
      }
      const result = await PhotoService.uploadPhoto({
        treeId: String(id),
        personId: String(pid),
        userId: req.user!.id,
        buffer: req.file.buffer,
        mimetype: req.file.mimetype,
        size: req.file.size,
      });
      res.json({ success: true, data: result });
    } catch (e) {
      next(e);
    }
  },
};
