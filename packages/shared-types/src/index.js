import { z } from "zod";
export const genderSchema = z.enum(["M", "F", "O"]);
export const treeRoleSchema = z.enum(["owner", "editor", "viewer"]);
export const treeVisibilitySchema = z.enum(["private", "unlisted"]);
/* ---------- ObjectId ---------- */
export const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;
export const objectIdSchema = z
    .string()
    .regex(OBJECT_ID_REGEX, "Invalid ObjectId");
/* ---------- ISO date ---------- */
export const isoDateSchema = z
    .string()
    .refine((s) => !Number.isNaN(Date.parse(s)), { message: "Invalid ISO date" });
/* ---------- Tree ---------- */
export const treeCreateSchema = z.object({
    name: z.string().min(1).max(100).trim(),
    description: z.string().max(500).trim().optional(),
});
export const treeUpdateSchema = z.object({
    name: z.string().min(1).max(100).trim().optional(),
    description: z.string().max(500).trim().optional(),
    visibility: treeVisibilitySchema.optional(),
});
/* ---------- Person ---------- */
const aliasesSchema = z.array(z.string().min(1).max(50).trim()).max(10);
export const personCreateSchema = z.object({
    name: z.string().min(1).max(100).trim(),
    gender: genderSchema,
    dob: isoDateSchema.optional(),
    fatherId: objectIdSchema.optional(),
    motherId: objectIdSchema.optional(),
    spouseIds: z.array(objectIdSchema).max(10).optional(),
    isDeceased: z.boolean().default(false),
    nickname: z.string().max(100).trim().optional(),
    aliases: aliasesSchema.optional(),
    photoUrl: z.string().url().optional(),
});
export const personUpdateSchema = z.object({
    name: z.string().min(1).max(100).trim().optional(),
    gender: genderSchema.optional(),
    dob: isoDateSchema.nullable().optional(),
    fatherId: objectIdSchema.nullable().optional(),
    motherId: objectIdSchema.nullable().optional(),
    spouseIds: z.array(objectIdSchema).max(10).optional(),
    isDeceased: z.boolean().optional(),
    nickname: z.string().max(100).trim().nullable().optional(),
    aliases: aliasesSchema.optional(),
    photoUrl: z.string().url().nullable().optional(),
});
export const personsListQuerySchema = z.object({
    selfId: objectIdSchema.optional(),
});
//# sourceMappingURL=index.js.map