import { Router, type Router as ExpressRouter } from "express";
import { InviteController } from "../controllers/InviteController.js";
import { requireAuth } from "../middleware/auth.middleware.js";

export const invitesRouter: ExpressRouter = Router();

// Public: validate invite (shows tree name to unauthenticated clicker)
invitesRouter.get("/:token", InviteController.validate);

// Protected: accept requires login
invitesRouter.post("/:token/accept", requireAuth, InviteController.accept);
