import mongoose, { Types } from "mongoose";
import { AppError } from "../middleware/error.middleware.js";
import { PersonRepository } from "../repositories/person.repository.js";
import { TreeAccessRepository } from "../repositories/treeAccess.repository.js";
import { toPersonDTO } from "../dtos/mappers.js";
import type {
  PersonCreateInput,
  PersonUpdateInput,
  PersonDTO,
  TreeRole,
} from "@vansh/shared-types";
import type { IPerson } from "../models/Person.js";

const personRepo = new PersonRepository();
const accessRepo = new TreeAccessRepository();

/* ---------- helpers ---------- */

async function assertAccess(
  treeId: string,
  userId: string,
  minRole: "viewer" | "editor" | "owner"
): Promise<TreeRole> {
  const access = await accessRepo.findByTreeAndUser(treeId, userId);
  // IDOR protection: no access === 404 (never 403, never leak existence)
  if (!access) throw new AppError(404, "NOT_FOUND", "Tree not found");

  const order: Record<TreeRole, number> = { viewer: 0, editor: 1, owner: 2 };
  if (order[access.role as TreeRole] < order[minRole]) {
    throw new AppError(403, "FORBIDDEN", `Requires ${minRole} role`);
  }
  return access.role as TreeRole;
}

/**
 * Walk ancestor chain from `startId` upwards (father + mother).
 * Returns true if `candidateAncestorId` is reachable (i.e., would form a cycle).
 */
async function wouldCreateCycle(
  treeId: string,
  startId: string,
  candidateAncestorId: string
): Promise<boolean> {
  const visited = new Set<string>([startId]);
  const queue: string[] = [startId];

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (current === candidateAncestorId) return true;

    const doc = await personRepo.findById(treeId, current);
    if (!doc) continue;

    const parents = [doc.fatherId, doc.motherId].filter(Boolean) as any[];
    for (const p of parents) {
      const pid = String(p);
      if (!visited.has(pid)) {
        visited.add(pid);
        queue.push(pid);
      }
    }
  }
  return false;
}

/**
 * Validate parent/spouse references before create or update.
 * `selfId` is null on create, the existing person id on update.
 */
async function validateReferences(
  treeId: string,
  selfId: string | null,
  input: {
    fatherId?: string | null;
    motherId?: string | null;
    spouseIds?: string[];
  }
): Promise<void> {
  // fatherId + motherId cannot be the same person
  if (
    input.fatherId &&
    input.motherId &&
    input.fatherId === input.motherId
  ) {
    throw new AppError(
      400,
      "VALIDATION_ERROR",
      "fatherId and motherId cannot be the same person"
    );
  }

  // No self-parenting
  if (selfId) {
    if (input.fatherId === selfId)
      throw new AppError(400, "VALIDATION_ERROR", "A person cannot be their own father");
    if (input.motherId === selfId)
      throw new AppError(400, "VALIDATION_ERROR", "A person cannot be their own mother");
    if (input.spouseIds?.includes(selfId))
      throw new AppError(400, "VALIDATION_ERROR", "A person cannot be their own spouse");
  }

  // All referenced ids must belong to the same tree
  const refIds = new Set<string>();
  if (input.fatherId) refIds.add(input.fatherId);
  if (input.motherId) refIds.add(input.motherId);
  (input.spouseIds ?? []).forEach((id) => refIds.add(id));

  if (refIds.size > 0) {
    const docs = await personRepo.findByIds(treeId, [...refIds]);
    const found = new Map(docs.map((d: any) => [String(d._id), d]));

    if (input.fatherId) {
      const father = found.get(input.fatherId);
      if (!father)
        throw new AppError(400, "VALIDATION_ERROR", "fatherId not found in tree");
      if (father.gender !== "M")
        throw new AppError(400, "VALIDATION_ERROR", "Father must have gender 'M'");
    }
    if (input.motherId) {
      const mother = found.get(input.motherId);
      if (!mother)
        throw new AppError(400, "VALIDATION_ERROR", "motherId not found in tree");
      if (mother.gender !== "F")
        throw new AppError(400, "VALIDATION_ERROR", "Mother must have gender 'F'");
    }
    if (input.spouseIds) {
      // Duplicates
      if (new Set(input.spouseIds).size !== input.spouseIds.length)
        throw new AppError(400, "VALIDATION_ERROR", "spouseIds contains duplicates");
      for (const sid of input.spouseIds) {
        if (!found.has(sid))
          throw new AppError(400, "VALIDATION_ERROR", `Spouse ${sid} not found in tree`);
      }
    }
  }

  // Ancestor cycle check (update only — create has no descendants yet)
  if (selfId) {
    if (input.fatherId) {
      const cycle = await wouldCreateCycle(treeId, input.fatherId, selfId);
      if (cycle)
        throw new AppError(400, "VALIDATION_ERROR", "Parent cycle detected");
    }
    if (input.motherId) {
      const cycle = await wouldCreateCycle(treeId, input.motherId, selfId);
      if (cycle)
        throw new AppError(400, "VALIDATION_ERROR", "Parent cycle detected");
    }
  }
}

/* ---------- service ---------- */

export class PersonService {
  async listByTree(
    userId: string,
    treeId: string,
    selfId?: string
  ): Promise<PersonDTO[]> {
    await assertAccess(treeId, userId, "viewer");

    // Validate selfId belongs to this tree if provided
    if (selfId) {
      const self = await personRepo.findById(treeId, selfId);
      if (!self)
        throw new AppError(400, "VALIDATION_ERROR", "Invalid selfId for this tree");
    }

    const persons = await personRepo.findAllByTree(treeId);
    return persons.map(toPersonDTO);
  }

  async getById(
    userId: string,
    treeId: string,
    personId: string,
    selfId?: string
  ): Promise<PersonDTO> {
    await assertAccess(treeId, userId, "viewer");

    if (selfId) {
      const self = await personRepo.findById(treeId, selfId);
      if (!self)
        throw new AppError(400, "VALIDATION_ERROR", "Invalid selfId for this tree");
    }

    const person = await personRepo.findById(treeId, personId);
    if (!person) throw new AppError(404, "NOT_FOUND", "Person not found");
    return toPersonDTO(person);
  }

  async create(
    userId: string,
    treeId: string,
    input: PersonCreateInput
  ): Promise<PersonDTO> {
    await assertAccess(treeId, userId, "editor");
    await validateReferences(treeId, null, {
      fatherId: input.fatherId,
      motherId: input.motherId,
      spouseIds: input.spouseIds,
    });

    const session = await mongoose.startSession();
    try {
      let created: any;
      await session.withTransaction(async () => {
        const doc = await personRepo.create(
          {
            treeId: new Types.ObjectId(treeId),
            name: input.name,
            gender: input.gender,
            dob: input.dob ? new Date(input.dob) : undefined,
            fatherId: input.fatherId
              ? new Types.ObjectId(input.fatherId)
              : undefined,
            motherId: input.motherId
              ? new Types.ObjectId(input.motherId)
              : undefined,
            spouseIds: (input.spouseIds ?? []).map(
              (id) => new Types.ObjectId(id)
            ),
            isDeceased: input.isDeceased ?? false,
            nickname: input.nickname,
            aliases: input.aliases ?? [],
            photoUrl: input.photoUrl,
          },
          session
        );
        created = doc;

        // Bidirectional spouse updates — sequential only
        for (const sid of input.spouseIds ?? []) {
          const spouse = await personRepo.findById(treeId, sid);
          if (!spouse) continue;
          const existing: string[] = (spouse.spouseIds ?? []).map((x: any) =>
            String(x)
          );
          if (!existing.includes(String(created._id))) {
            await personRepo.updateById(
              treeId,
              sid,
              {
                spouseIds: [
                  ...spouse.spouseIds,
                  new Types.ObjectId(String(created._id)),
                ] as any,
              },
              session
            );
          }
        }
      });
      return toPersonDTO(created);
    } finally {
      await session.endSession();
    }
  }

  async update(
    userId: string,
    treeId: string,
    personId: string,
    input: PersonUpdateInput
  ): Promise<PersonDTO> {
    await assertAccess(treeId, userId, "editor");

    const existing = await personRepo.findById(treeId, personId);
    if (!existing) throw new AppError(404, "NOT_FOUND", "Person not found");

    // Only validate if any of the ref fields are being touched
    const touchesRefs =
      input.fatherId !== undefined ||
      input.motherId !== undefined ||
      input.spouseIds !== undefined;
    if (touchesRefs) {
      await validateReferences(treeId, personId, {
        fatherId: input.fatherId === undefined ? undefined : input.fatherId,
        motherId: input.motherId === undefined ? undefined : input.motherId,
        spouseIds: input.spouseIds,
      });
    }

    const session = await mongoose.startSession();
    try {
      let updated: any;
      await session.withTransaction(async () => {
        const update: Partial<IPerson> = {};
        if (input.name !== undefined) update.name = input.name;
        if (input.gender !== undefined) update.gender = input.gender;
        if (input.dob !== undefined)
          update.dob = input.dob ? new Date(input.dob) : undefined;
        if (input.fatherId !== undefined)
          update.fatherId = input.fatherId
            ? new Types.ObjectId(input.fatherId)
            : undefined;
        if (input.motherId !== undefined)
          update.motherId = input.motherId
            ? new Types.ObjectId(input.motherId)
            : undefined;
        if (input.isDeceased !== undefined)
          update.isDeceased = input.isDeceased;
        if (input.nickname !== undefined)
          update.nickname = input.nickname ?? undefined;
        if (input.aliases !== undefined) update.aliases = input.aliases;
        if (input.photoUrl !== undefined)
          update.photoUrl = input.photoUrl ?? undefined;

        // Spouse IDs = full replacement + bidirectional sync
        if (input.spouseIds !== undefined) {
          const oldSpouseIds = new Set(
            (existing.spouseIds ?? []).map((x: any) => String(x))
          );
          const newSpouseIds = new Set(input.spouseIds);

          const toAdd = input.spouseIds.filter((id) => !oldSpouseIds.has(id));
          const toRemove = [...oldSpouseIds].filter((id) => !newSpouseIds.has(id));

          update.spouseIds = input.spouseIds.map(
            (id) => new Types.ObjectId(id)
          );

          // Sequential adds
          for (const sid of toAdd) {
            const spouse = await personRepo.findById(treeId, sid);
            if (!spouse) continue;
            const existingIds: any[] = spouse.spouseIds ?? [];
            if (!existingIds.some((x) => String(x) === personId)) {
              await personRepo.updateById(
                treeId,
                sid,
                {
                  spouseIds: [...existingIds, new Types.ObjectId(personId)],
                },
                session
              );
            }
          }
          // Sequential removes
          for (const sid of toRemove) {
            const spouse = await personRepo.findById(treeId, sid);
            if (!spouse) continue;
            const filtered = (spouse.spouseIds ?? []).filter(
              (x: any) => String(x) !== personId
            );
            await personRepo.updateById(
              treeId,
              sid,
              { spouseIds: filtered as any },
              session
            );
          }
        }

        updated = await personRepo.updateById(treeId, personId, update, session);
      });
      return toPersonDTO(updated);
    } finally {
      await session.endSession();
    }
  }

  /** Owner only. Cascades inside a transaction. Tree stays alive if empty. */
  async delete(
    userId: string,
    treeId: string,
    personId: string
  ): Promise<void> {
    await assertAccess(treeId, userId, "owner");

    const existing = await personRepo.findById(treeId, personId);
    if (!existing) throw new AppError(404, "NOT_FOUND", "Person not found");

    const session = await mongoose.startSession();
    try {
      await session.withTransaction(async () => {
        // Sequential cascade — no Promise.all inside transactions
        await personRepo.nullifyFather(treeId, personId, session);
        await personRepo.nullifyMother(treeId, personId, session);
        await personRepo.pullFromSpouses(treeId, personId, session);
        await personRepo.deleteById(treeId, personId, session);
        // Tree stays intact even if empty
      });
    } finally {
      await session.endSession();
    }
  }
}