import { Types } from "mongoose";
import { Tree, type ITree } from "../models/Tree.js";

export class TreeRepository {
  async findById(treeId: string) {
    return Tree.findById(treeId).lean();
  }

  async findManyByIds(ids: string[]) {
    if (ids.length === 0) return [];
    return Tree.find({ _id: { $in: ids.map((id) => new Types.ObjectId(id)) } })
      .lean();
  }

  async create(data: Partial<ITree>, session?: any) {
    const [doc] = await Tree.create([data], { session });
    return doc.toObject();
  }

  async updateById(treeId: string, update: Partial<ITree>) {
    return Tree.findByIdAndUpdate(
      treeId,
      { $set: update },
      { new: true }
    ).lean();
  }

  async deleteById(treeId: string, session?: any) {
    return Tree.findByIdAndDelete(treeId, { session }).lean();
  }
}