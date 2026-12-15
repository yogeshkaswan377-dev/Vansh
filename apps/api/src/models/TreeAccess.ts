import mongoose, { Schema, type Document, type Types } from "mongoose";

export type TreeRole = "owner" | "editor" | "viewer";

export interface ITreeAccess extends Document {
  treeId: Types.ObjectId;
  userId: string;
  role: TreeRole;
  createdAt: Date;
}

const treeAccessSchema = new Schema<ITreeAccess>(
  {
    treeId: {
      type: Schema.Types.ObjectId,
      ref: "Tree",
      required: true,
      index: true,
    },
    userId: {
      type: String,
      required: true,
      index: true,
    },
    role: {
      type: String,
      enum: ["owner", "editor", "viewer"],
      required: true,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

treeAccessSchema.index({ treeId: 1, userId: 1 }, { unique: true });

treeAccessSchema.index(
  { treeId: 1 },
  {
    unique: true,
    partialFilterExpression: { role: "owner" },
    name: "one_owner_per_tree",
  }
);

export const TreeAccess = mongoose.model<ITreeAccess>("TreeAccess", treeAccessSchema);