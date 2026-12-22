import { calculateRelation, type RelationResult } from "@vansh/relation-engine";
import { AppError } from "../middleware/error.middleware.js";
import { PersonRepository } from "../repositories/person.repository.js";
import { TreeAccessRepository } from "../repositories/treeAccess.repository.js";

const personRepo = new PersonRepository();
const treeAccessRepo = new TreeAccessRepository();

export const CalculatorService = {
  async calculate(params: {
    treeId: string;
    userId: string;
    personAId: string;
    personBId: string;
  }): Promise<RelationResult | null> {
    // IDOR: 404 for no access, never 403
    const access = await treeAccessRepo.findByTreeAndUser(
      params.treeId,
      params.userId,
    );
    if (!access) throw new AppError(404, "NOT_FOUND", "Tree not found");

    if (params.personAId === params.personBId) {
      throw new AppError(
        400,
        "VALIDATION_ERROR",
        "personAId and personBId must differ",
      );
    }

    const persons = await personRepo.findAllByTreeForGraph(params.treeId);
    const a = persons.find((p) => p._id.toString() === params.personAId);
    const b = persons.find((p) => p._id.toString() === params.personBId);
    if (!a || !b) throw new AppError(404, "NOT_FOUND", "Person not found");

    return calculateRelation({
      selfId: params.personAId,
      targetId: params.personBId,
      persons: persons.map((p) => ({
        _id: p._id.toString(),
        name: p.name,
        gender: p.gender,
        dob: p.dob ? new Date(p.dob).toISOString() : undefined,
        fatherId: p.fatherId ? p.fatherId.toString() : undefined,
        motherId: p.motherId ? p.motherId.toString() : undefined,
        spouseIds: (p.spouseIds ?? []).map((s) => s.toString()),
        isDeceased: p.isDeceased ?? false,
      })),
    });
  },
};
