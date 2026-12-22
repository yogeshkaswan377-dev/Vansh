import mongoose, { Schema, type InferSchemaType } from "mongoose";

const inviteSchema = new Schema(
  {
    tokenHash: { type: String, required: true, unique: true, index: true },
    treeId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "Tree",
      index: true,
    },
    role: {
      type: String,
      enum: ["editor", "viewer"],
      default: "viewer",
      required: true,
    },
    createdBy: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    usedAt: { type: Date, default: null },
    usedBy: { type: String, default: null },
  },
  { timestamps: true }
);

// TTL index auto-deletes expired invites (MongoDB background sweep ~60s)
inviteSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type InviteDoc = InferSchemaType<typeof inviteSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Invite = mongoose.model("Invite", inviteSchema);