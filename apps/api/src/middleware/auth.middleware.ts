import type { Request, Response, NextFunction } from "express";
import { fromNodeHeaders } from "better-auth/node";
import type { Auth } from "../lib/auth.js";
import { logger } from "../lib/logger.js";

export function createAttachUser(auth: Auth) {
  return async function attachUser(
    req: Request,
    _res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const session = await auth.api.getSession({
        headers: fromNodeHeaders(req.headers),
      });

      if (session) {
        req.user = {
          id: session.user.id,
          email: session.user.email,
          name: session.user.name,
        };
        req.session = {
          id: session.session.id,
          userId: session.session.userId,
          expiresAt: session.session.expiresAt,
        };
      }
    } catch (err) {
      logger.debug({ err }, "getSession failed — continuing unauthenticated");
    }

    next();
  };
}

export function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (!req.user || !req.session) {
    res.status(401).json({
      success: false,
      error: { code: "UNAUTHORIZED", message: "Authentication required" },
    });
    return;
  }
  next();
}