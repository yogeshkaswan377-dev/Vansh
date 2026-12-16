import { Schema, model, Types, type Document } from "mongoose";

export type PersonGender = "M" | "F" | "O";

export interface IPerson {
  treeId: Types.ObjectId;
  name: string;
  gender: PersonGender;
  dob?: Date;
  fatherId?: Types.ObjectId;
  motherId?: Types.ObjectId;
  spouseIds: Types.ObjectId[];
  isDeceased: boolean;
  nickname?: string;
  aliases: string[];
  photoUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export type PersonDoc = IPerson & Document;

const personSchema = new Schema<IPerson>(
  {
    treeId: {
      type: Schema.Types.ObjectId,
      ref: "Tree",
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    gender: { type: String, enum: ["M", "F", "O"], required: true },
    dob: { type: Date },
    fatherId: { type: Schema.Types.ObjectId, ref: "Person", index: true },
    motherId: { type: Schema.Types.ObjectId, ref: "Person", index: true },
    spouseIds: {
      type: [Schema.Types.ObjectId],
      ref: "Person",
      default: [],
    },
    isDeceased: { type: Boolean, default: false },
    nickname: { type: String, trim: true, maxlength: 100 },
    aliases: { type: [String], default: [] },
    photoUrl: { type: String },
  },
  { timestamps: true }
);

// Compound index helps graph queries + prevents accidental tree cross-reads
personSchema.index({ treeId: 1, createdAt: 1 });

export const Person = model<IPerson>("Person", personSchema);