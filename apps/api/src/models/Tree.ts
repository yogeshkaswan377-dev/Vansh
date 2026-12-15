import mongoose, { Schema, type Document } from "mongoose";

export interface ITree extends Document {
  name: string;
  description?: string;
  visibility: "private" | "unlisted";
  createdAt: Date;
  updatedAt: Date;
}

const treeSchema = new Schema<ITree>(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, trim: true, maxlength: 500 },
    visibility: {
      type: String,
      enum: ["private", "unlisted"],
      default: "private",
    },
  },
  { timestamps: true }
);

export const Tree = mongoose.model<ITree>("Tree", treeSchema);