import { Types } from "mongoose";
import { TreeAccess, type ITreeAccess } from "../models/TreeAccess.js";

export class TreeAccessRepository {
  async findByUser(userId: string) {
    return TreeAccess.find({ userId }).lean();
  }

  async findByTree(treeId: string) {
    return TreeAccess.find({ treeId: new Types.ObjectId(treeId) }).lean();
  }

  async findByTreeAndUser(treeId: string, userId: string) {
    return TreeAccess.findOne({
      treeId: new Types.ObjectId(treeId),
      userId,
    }).lean();
  }

  /** Phase 3a: used by CronService to email the tree owner on data issues. */
  async findOwner(treeId: string) {
    return TreeAccess.findOne({
      treeId: new Types.ObjectId(treeId),
      role: "owner",
    }).lean();
  }

  async create(data: Partial<ITreeAccess>, session?: any) {
    const [doc] = await TreeAccess.create([data], { session });
    if (!doc) throw new Error("Failed to create TreeAccess");
    return doc.toObject();
  }

  async deleteByTree(
    treeId: string,
    session?: any,
  ): Promise<{ deletedCount: number }> {
    const result = await TreeAccess.deleteMany(
      { treeId: new Types.ObjectId(treeId) },
      { session },
    );
    return { deletedCount: result.deletedCount ?? 0 };
  }
}
