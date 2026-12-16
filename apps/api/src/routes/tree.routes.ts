import { Router } from "express";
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

export const treeRouter = Router();

treeRouter.use(requireAuth);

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