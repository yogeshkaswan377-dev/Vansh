import type { Request, Response, NextFunction } from "express";
import { PersonService } from "../services/person.service.js";
import {
  personCreateSchema,
  personUpdateSchema,
  personsListQuerySchema,
  objectIdSchema,
} from "@vansh/shared-types";

const service = new PersonService();

export async function listPersons(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const treeId = objectIdSchema.parse(req.params.treeId);
    const { selfId } = personsListQuerySchema.parse(req.query);
    const data = await service.listByTree(req.user!.id, treeId, selfId);
    res.json({ success: true, data });
  } catch (e) {
    next(e);
  }
}

export async function getPerson(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const treeId = objectIdSchema.parse(req.params.treeId);
    const personId = objectIdSchema.parse(req.params.pid);
    const { selfId } = personsListQuerySchema.parse(req.query);
    const data = await service.getById(req.user!.id, treeId, personId, selfId);
    res.json({ success: true, data });
  } catch (e) {
    next(e);
  }
}

export async function createPerson(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const treeId = objectIdSchema.parse(req.params.treeId);
    const input = personCreateSchema.parse(req.body);
    const data = await service.create(req.user!.id, treeId, input);
    res.status(201).json({ success: true, data });
  } catch (e) {
    next(e);
  }
}

export async function updatePerson(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const treeId = objectIdSchema.parse(req.params.treeId);
    const personId = objectIdSchema.parse(req.params.pid);
    const input = personUpdateSchema.parse(req.body);
    const data = await service.update(req.user!.id, treeId, personId, input);
    res.json({ success: true, data });
  } catch (e) {
    next(e);
  }
}

export async function deletePerson(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const treeId = objectIdSchema.parse(req.params.treeId);
    const personId = objectIdSchema.parse(req.params.pid);
    await service.delete(req.user!.id, treeId, personId);
    res.status(204).send();
  } catch (e) {
    next(e);
  }
}