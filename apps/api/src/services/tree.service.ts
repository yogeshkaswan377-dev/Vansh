import mongoose from "mongoose";
import { AppError } from "../middleware/error.middleware.js";
import { TreeRepository } from "../repositories/tree.repository.js";
import { TreeAccessRepository } from "../repositories/treeAccess.repository.js";
import { PersonRepository } from "../repositories/person.repository.js";
import { toTreeDTO } from "../dtos/mappers.js";
import type {
  TreeCreateInput,
  TreeUpdateInput,
  TreeDisplayDTO,
  TreeRole,
} from "@vansh/shared-types";
import { Person } from "../models/Person.js";
import { TreeAccess } from "../models/TreeAccess.js";

const treeRepo = new TreeRepository();
const accessRepo = new TreeAccessRepository();
const personRepo = new PersonRepository();

export class TreeService {
  /** List all trees for user (via TreeAccess) with memberCount + role. */
  async listForUser(userId: string): Promise<TreeDisplayDTO[]> {
    const accesses = await accessRepo.findByUser(userId);
    if (accesses.length === 0) return [];

    const treeIds = accesses.map((a) => String(a.treeId));
    const [trees, counts] = await Promise.all([
      treeRepo.findManyByIds(treeIds),
      Promise.all(
        treeIds.map(async (tid) => ({
          treeId: tid,
          count: await personRepo.countByTree(tid),
        }))
      ),
    ]);

    const countMap = new Map(counts.map((c) => [c.treeId, c.count]));
    const treeMap = new Map(trees.map((t) => [String(t._id), t]));

    return accesses
      .map((a) => {
        const tree = treeMap.get(String(a.treeId));
        if (!tree) return null;
        return toTreeDTO(tree, a.role as TreeRole, countMap.get(String(a.treeId)) ?? 0);
      })
      .filter((d): d is TreeDisplayDTO => d !== null);
  }

  /** Get tree detail. 404 if not found OR no access. */
  async getById(userId: string, treeId: string): Promise<TreeDisplayDTO> {
    const access = await accessRepo.findByTreeAndUser(treeId, userId);
    if (!access) throw new AppError(404, "NOT_FOUND", "Tree not found");

    const tree = await treeRepo.findById(treeId);
    if (!tree) throw new AppError(404, "NOT_FOUND", "Tree not found");

    const count = await personRepo.countByTree(treeId);
    return toTreeDTO(tree, access.role as TreeRole, count);
  }

  /** Create tree + owner TreeAccess in a transaction. */
  async create(userId: string, input: TreeCreateInput): Promise<TreeDisplayDTO> {
    const session = await mongoose.startSession();
    try {
      let createdTree: any;
      await session.withTransaction(async () => {
        const tree = await treeRepo.create(
          {
            name: input.name,
            description: input.description,
            visibility: "private",
          },
          session
        );
        createdTree = tree;
        await accessRepo.create(
          {
            treeId: tree._id,
            userId, // String (Better Auth id)
            role: "owner",
          },
          session
        );
      });
      return toTreeDTO(createdTree, "owner", 0);
    } finally {
      await session.endSession();
    }
  }

  /** Update tree metadata. 404 no access; 403 viewer. */
  async update(
    userId: string,
    treeId: string,
    input: TreeUpdateInput
  ): Promise<TreeDisplayDTO> {
    const access = await accessRepo.findByTreeAndUser(treeId, userId);
    if (!access) throw new AppError(404, "NOT_FOUND", "Tree not found");
    if (access.role === "viewer")
      throw new AppError(403, "FORBIDDEN", "Viewers cannot edit tree");

    const updated = await treeRepo.updateById(treeId, input);
    if (!updated) throw new AppError(404, "NOT_FOUND", "Tree not found");

    const count = await personRepo.countByTree(treeId);
    return toTreeDTO(updated, access.role as TreeRole, count);
  }

  /** Delete tree + cascade persons/access/invites in a transaction. Owner only. */
  async delete(userId: string, treeId: string): Promise<void> {
    const access = await accessRepo.findByTreeAndUser(treeId, userId);
    if (!access) throw new AppError(404, "NOT_FOUND", "Tree not found");
    if (access.role !== "owner")
      throw new AppError(403, "FORBIDDEN", "Only owner can delete tree");

    const session = await mongoose.startSession();
    try {
      await session.withTransaction(async () => {
        // Sequential ops only inside transactions (no Promise.all)
        await Person.deleteMany(
          { treeId: new mongoose.Types.ObjectId(treeId) },
          { session }
        );
        await TreeAccess.deleteMany(
          { treeId: new mongoose.Types.ObjectId(treeId) },
          { session }
        );
        // Invites collection is Phase 3 — no-op here
        await treeRepo.deleteById(treeId, session);
      });
    } finally {
      await session.endSession();
    }
  }
}