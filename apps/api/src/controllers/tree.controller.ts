import type { Request, Response, NextFunction } from "express";
import { TreeService } from "../services/tree.service.js";
import {
  treeCreateSchema,
  treeUpdateSchema,
  objectIdSchema,
} from "@vansh/shared-types";

const service = new TreeService();

export async function listTrees(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const data = await service.listForUser(req.user!.id);
    res.json({ success: true, data });
  } catch (e) {
    next(e);
  }
}

export async function createTree(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const input = treeCreateSchema.parse(req.body);
    const data = await service.create(req.user!.id, input);
    res.status(201).json({ success: true, data });
  } catch (e) {
    next(e);
  }
}

export async function getTree(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const treeId = objectIdSchema.parse(req.params.id);
    const data = await service.getById(req.user!.id, treeId);
    res.json({ success: true, data });
  } catch (e) {
    next(e);
  }
}

export async function updateTree(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const treeId = objectIdSchema.parse(req.params.id);
    const input = treeUpdateSchema.parse(req.body);
    const data = await service.update(req.user!.id, treeId, input);
    res.json({ success: true, data });
  } catch (e) {
    next(e);
  }
}

export async function deleteTree(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const treeId = objectIdSchema.parse(req.params.id);
    await service.delete(req.user!.id, treeId);
    res.status(204).send();
  } catch (e) {
    next(e);
  }
}