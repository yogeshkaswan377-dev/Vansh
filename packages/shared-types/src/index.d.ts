import { z } from "zod";
export type Gender = "M" | "F" | "O";
export type TreeRole = "owner" | "editor" | "viewer";
export type TreeVisibility = "private" | "unlisted";
export declare const genderSchema: z.ZodEnum<["M", "F", "O"]>;
export declare const treeRoleSchema: z.ZodEnum<["owner", "editor", "viewer"]>;
export declare const treeVisibilitySchema: z.ZodEnum<["private", "unlisted"]>;
export declare const OBJECT_ID_REGEX: RegExp;
export declare const objectIdSchema: z.ZodString;
export declare const isoDateSchema: z.ZodEffects<z.ZodString, string, string>;
export declare const treeCreateSchema: z.ZodObject<{
    name: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    name: string;
    description?: string | undefined;
}, {
    name: string;
    description?: string | undefined;
}>;
export declare const treeUpdateSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    visibility: z.ZodOptional<z.ZodEnum<["private", "unlisted"]>>;
}, "strip", z.ZodTypeAny, {
    name?: string | undefined;
    description?: string | undefined;
    visibility?: "private" | "unlisted" | undefined;
}, {
    name?: string | undefined;
    description?: string | undefined;
    visibility?: "private" | "unlisted" | undefined;
}>;
export declare const personCreateSchema: z.ZodObject<{
    name: z.ZodString;
    gender: z.ZodEnum<["M", "F", "O"]>;
    dob: z.ZodOptional<z.ZodEffects<z.ZodString, string, string>>;
    fatherId: z.ZodOptional<z.ZodString>;
    motherId: z.ZodOptional<z.ZodString>;
    spouseIds: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    isDeceased: z.ZodDefault<z.ZodBoolean>;
    nickname: z.ZodOptional<z.ZodString>;
    aliases: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    photoUrl: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    name: string;
    gender: "M" | "F" | "O";
    isDeceased: boolean;
    dob?: string | undefined;
    fatherId?: string | undefined;
    motherId?: string | undefined;
    spouseIds?: string[] | undefined;
    nickname?: string | undefined;
    aliases?: string[] | undefined;
    photoUrl?: string | undefined;
}, {
    name: string;
    gender: "M" | "F" | "O";
    dob?: string | undefined;
    fatherId?: string | undefined;
    motherId?: string | undefined;
    spouseIds?: string[] | undefined;
    isDeceased?: boolean | undefined;
    nickname?: string | undefined;
    aliases?: string[] | undefined;
    photoUrl?: string | undefined;
}>;
export declare const personUpdateSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    gender: z.ZodOptional<z.ZodEnum<["M", "F", "O"]>>;
    dob: z.ZodOptional<z.ZodNullable<z.ZodEffects<z.ZodString, string, string>>>;
    fatherId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    motherId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    spouseIds: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    isDeceased: z.ZodOptional<z.ZodBoolean>;
    nickname: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    aliases: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    photoUrl: z.ZodOptional<z.ZodNullable<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    name?: string | undefined;
    gender?: "M" | "F" | "O" | undefined;
    dob?: string | null | undefined;
    fatherId?: string | null | undefined;
    motherId?: string | null | undefined;
    spouseIds?: string[] | undefined;
    isDeceased?: boolean | undefined;
    nickname?: string | null | undefined;
    aliases?: string[] | undefined;
    photoUrl?: string | null | undefined;
}, {
    name?: string | undefined;
    gender?: "M" | "F" | "O" | undefined;
    dob?: string | null | undefined;
    fatherId?: string | null | undefined;
    motherId?: string | null | undefined;
    spouseIds?: string[] | undefined;
    isDeceased?: boolean | undefined;
    nickname?: string | null | undefined;
    aliases?: string[] | undefined;
    photoUrl?: string | null | undefined;
}>;
export declare const personsListQuerySchema: z.ZodObject<{
    selfId: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    selfId?: string | undefined;
}, {
    selfId?: string | undefined;
}>;
export type TreeCreateInput = z.infer<typeof treeCreateSchema>;
export type TreeUpdateInput = z.infer<typeof treeUpdateSchema>;
export type PersonCreateInput = z.infer<typeof personCreateSchema>;
export type PersonUpdateInput = z.infer<typeof personUpdateSchema>;
export type PersonsListQuery = z.infer<typeof personsListQuerySchema>;
export interface TreeDisplayDTO {
    id: string;
    name: string;
    description?: string;
    visibility: TreeVisibility;
    memberCount: number;
    createdAt: string;
    updatedAt: string;
    role: TreeRole;
}
export interface PersonDTO {
    id: string;
    treeId: string;
    name: string;
    gender: Gender;
    dob?: string;
    fatherId?: string;
    motherId?: string;
    spouseIds: string[];
    isDeceased: boolean;
    nickname?: string;
    aliases: string[];
    photoUrl?: string;
    createdAt: string;
    updatedAt: string;
}
export interface PersonGraphNode {
    _id: string;
    name: string;
    gender: Gender;
    dob?: string;
    fatherId?: string;
    motherId?: string;
    spouseIds: string[];
    isDeceased: boolean;
}
export interface RelationResult {
    primaryLabel: string;
    primaryPath: string;
    description: string;
    address: string;
    hasDirectTerm: boolean;
    alternates: RelationResult[];
    confidence: "high" | "low";
    warnings: string[];
}
export interface ApiSuccess<T> {
    success: true;
    data: T;
}
export interface ApiError {
    success: false;
    error: {
        code: string;
        message: string;
        fields?: Record<string, string>;
    };
}
export type ApiResponse<T> = ApiSuccess<T> | ApiError;
//# sourceMappingURL=index.d.ts.map