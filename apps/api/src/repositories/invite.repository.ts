import { Invite, type InviteDoc } from "../models/Invite.js";

export const InviteRepository = {
  async create(data: {
    tokenHash: string;
    treeId: string;
    role: "editor" | "viewer";
    createdBy: string;
    expiresAt: Date;
  }): Promise<InviteDoc> {
    return (await Invite.create(data)) as unknown as InviteDoc;
  },

  async findByTokenHash(tokenHash: string): Promise<InviteDoc | null> {
    return (await Invite.findOne({ tokenHash }).lean()) as InviteDoc | null;
  },

  async markUsed(id: string, userId: string): Promise<void> {
    await Invite.updateOne(
      { _id: id },
      { $set: { usedAt: new Date(), usedBy: userId } },
    );
  },

  async deleteByTree(treeId: string): Promise<void> {
    await Invite.deleteMany({ treeId });
  },
};
