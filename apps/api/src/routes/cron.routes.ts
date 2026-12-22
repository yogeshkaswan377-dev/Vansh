import { Router, type Router as ExpressRouter } from "express";
import { CronController } from "../controllers/CronController.js";

export const cronRouter: ExpressRouter = Router();
cronRouter.post("/validate", CronController.validate);
