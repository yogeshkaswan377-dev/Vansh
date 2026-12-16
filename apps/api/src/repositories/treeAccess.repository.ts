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

  async create(data: Partial<ITreeAccess>, session?: any) {
    const [doc] = await TreeAccess.create([data], { session });
    return doc.toObject();
  }

  async deleteByTree(treeId: string, session?: any) {
    return TreeAccess.deleteMany(
      { treeId: new Types.ObjectId(treeId) },
      { session }
    );
  }
}