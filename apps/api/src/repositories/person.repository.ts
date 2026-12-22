import { Types } from "mongoose";
import { Person, type IPerson } from "../models/Person.js";

const GRAPH_PROJECTION = {
  _id: 1,
  name: 1,
  gender: 1,
  dob: 1,
  fatherId: 1,
  motherId: 1,
  spouseIds: 1,
  isDeceased: 1,
} as const;

export class PersonRepository {
  async findAllByTree(treeId: string) {
    return Person.find({ treeId: new Types.ObjectId(treeId) })
      .sort({ createdAt: 1 })
      .lean();
  }

  /** Lean projection used by the relation engine (exact fields only). */
  async findAllByTreeForGraph(treeId: string) {
    return Person.find({ treeId: new Types.ObjectId(treeId) })
      .select(GRAPH_PROJECTION)
      .sort({ createdAt: 1 })
      .lean();
  }

  async findById(treeId: string, personId: string) {
    return Person.findOne({
      _id: new Types.ObjectId(personId),
      treeId: new Types.ObjectId(treeId),
    }).lean();
  }

  /**
   * Phase 3a: alias for PhotoService / CalculatorService — arg order is
   * (personId, treeId), opposite of findById. Delegates to findById.
   */
  async findByIdInTree(personId: string, treeId: string) {
    return this.findById(treeId, personId);
  }

  async findByIds(treeId: string, ids: string[]) {
    if (ids.length === 0) return [];
    return Person.find({
      _id: { $in: ids.map((id) => new Types.ObjectId(id)) },
      treeId: new Types.ObjectId(treeId),
    }).lean();
  }

  async create(data: Partial<IPerson>, session?: any) {
    const [doc] = await Person.create([data], { session });
    if (!doc) throw new Error("Failed to create Person");
    return doc.toObject();
  }

  async updateById(
    treeId: string,
    personId: string,
    update: Partial<IPerson>,
    session?: any,
  ) {
    return Person.findOneAndUpdate(
      {
        _id: new Types.ObjectId(personId),
        treeId: new Types.ObjectId(treeId),
      },
      { $set: update },
      { new: true, session },
    ).lean();
  }

  async deleteById(treeId: string, personId: string, session?: any) {
    return Person.findOneAndDelete(
      {
        _id: new Types.ObjectId(personId),
        treeId: new Types.ObjectId(treeId),
      },
      { session },
    ).lean();
  }

  /** Set fatherId=null on all persons in tree whose fatherId === personId. */
  async nullifyFather(treeId: string, personId: string, session?: any) {
    return Person.updateMany(
      {
        treeId: new Types.ObjectId(treeId),
        fatherId: new Types.ObjectId(personId),
      },
      { $set: { fatherId: null } },
      { session },
    );
  }

  async nullifyMother(treeId: string, personId: string, session?: any) {
    return Person.updateMany(
      {
        treeId: new Types.ObjectId(treeId),
        motherId: new Types.ObjectId(personId),
      },
      { $set: { motherId: null } },
      { session },
    );
  }

  async pullFromSpouses(treeId: string, personId: string, session?: any) {
    return Person.updateMany(
      {
        treeId: new Types.ObjectId(treeId),
        spouseIds: new Types.ObjectId(personId),
      },
      { $pull: { spouseIds: new Types.ObjectId(personId) } },
      { session },
    );
  }

  async countByTree(treeId: string) {
    return Person.countDocuments({ treeId: new Types.ObjectId(treeId) });
  }

  async updatePhotoUrl(
    personId: string,
    photoUrl: string | null,
  ): Promise<void> {
    await Person.findByIdAndUpdate(personId, { $set: { photoUrl } });
  }
}
