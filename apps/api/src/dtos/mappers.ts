import type { PersonDTO, TreeDisplayDTO, TreeRole } from "@vansh/shared-types";
import type { IPerson } from "../models/Person.js";
import type { ITree } from "../models/Tree.js";

export function toPersonDTO(doc: any): PersonDTO {
  return {
    id: String(doc._id),
    treeId: String(doc.treeId),
    name: doc.name,
    gender: doc.gender,
    dob: doc.dob ? new Date(doc.dob).toISOString() : undefined,
    fatherId: doc.fatherId ? String(doc.fatherId) : undefined,
    motherId: doc.motherId ? String(doc.motherId) : undefined,
    spouseIds: (doc.spouseIds ?? []).map((id: any) => String(id)),
    isDeceased: Boolean(doc.isDeceased),
    nickname: doc.nickname,
    aliases: doc.aliases ?? [],
    photoUrl: doc.photoUrl,
    createdAt: new Date(doc.createdAt).toISOString(),
    updatedAt: new Date(doc.updatedAt).toISOString(),
  };
}

export function toTreeDTO(
  tree: any,
  role: TreeRole,
  memberCount: number
): TreeDisplayDTO {
  return {
    id: String(tree._id),
    name: tree.name,
    description: tree.description,
    visibility: tree.visibility,
    memberCount,
    createdAt: new Date(tree.createdAt).toISOString(),
    updatedAt: new Date(tree.updatedAt).toISOString(),
    role,
  };
}