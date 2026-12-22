import { Types } from "mongoose";
import { Tree, type ITree } from "../models/Tree.js";

export class TreeRepository {
  async findById(treeId: string) {
    return Tree.findById(treeId).lean();
  }

  async findManyByIds(ids: string[]) {
    if (ids.length === 0) return [];
    return Tree.find({
      _id: { $in: ids.map((id) => new Types.ObjectId(id)) },
    }).lean();
  }

  /** Phase 3a: used by CronService to iterate over all trees. */
  async findAllIdsAndNames(): Promise<
    Array<{ _id: Types.ObjectId; name: string }>
  > {
    const docs = await Tree.find({}, { _id: 1, name: 1 }).lean();
    return docs.map((d) => ({
      _id: d._id as Types.ObjectId,
      name: d.name as string,
    }));
  }

  async create(data: Partial<ITree>, session?: any) {
    const [doc] = await Tree.create([data], { session });
    if (!doc) throw new Error("Failed to create Tree");
    return doc.toObject();
  }

  async updateById(treeId: string, update: Partial<ITree>) {
    return Tree.findByIdAndUpdate(
      treeId,
      { $set: update },
      { new: true },
    ).lean();
  }

  async deleteById(treeId: string, session?: any) {
    return Tree.findByIdAndDelete(treeId, { session }).lean();
  }
}
