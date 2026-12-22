import { Router, type Router as ExpressRouter } from "express";
import multer from "multer";
import { requireAuth } from "../middleware/auth.middleware.js";
import {
  listTrees,
  createTree,
  getTree,
  updateTree,
  deleteTree,
} from "../controllers/tree.controller.js";
import {
  listPersons,
  getPerson,
  createPerson,
  updatePerson,
  deletePerson,
} from "../controllers/person.controller.js";
import { CalculatorController } from "../controllers/CalculatorController.js";
import { PhotoController } from "../controllers/PhotoController.js";
import { InviteController } from "../controllers/InviteController.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB
});

export const treeRouter: ExpressRouter = Router();

treeRouter.use(requireAuth);

// Tree routes
treeRouter.get("/", listTrees);
treeRouter.post("/", createTree);
treeRouter.get("/:id", getTree);
treeRouter.patch("/:id", updateTree);
treeRouter.delete("/:id", deleteTree);

// Nested person routes
treeRouter.get("/:treeId/persons", listPersons);
treeRouter.post("/:treeId/persons", createPerson);
treeRouter.get("/:treeId/persons/:pid", getPerson);
treeRouter.patch("/:treeId/persons/:pid", updatePerson);
treeRouter.delete("/:treeId/persons/:pid", deletePerson);

// X↔Y calculator
treeRouter.post("/:id/relations/calculate", CalculatorController.calculate);

// Photo upload
treeRouter.post(
  "/:id/persons/:pid/photo",
  upload.single("photo"),
  PhotoController.upload,
);

// Invite create (owner only — checked in service)
treeRouter.post("/:id/invites", InviteController.create);
