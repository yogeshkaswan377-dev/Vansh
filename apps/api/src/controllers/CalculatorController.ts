import type { Request, Response, NextFunction } from "express";
import { CalculatorService } from "../services/CalculatorService.js";
import { AppError } from "../middleware/error.middleware.js";

export const CalculatorController = {
  async calculate(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { personAId, personBId } = req.body as {
        personAId?: string;
        personBId?: string;
      };
      if (!personAId || !personBId) {
        throw new AppError(
          400,
          "VALIDATION_ERROR",
          "personAId and personBId are required",
        );
      }
      const result = await CalculatorService.calculate({
        treeId: String(id),
        userId: req.user!.id,
        personAId,
        personBId,
      });
      res.json({ success: true, data: result });
    } catch (e) {
      next(e);
    }
  },
};
