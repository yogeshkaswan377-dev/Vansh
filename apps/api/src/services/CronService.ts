import { PersonRepository } from "../repositories/person.repository.js";
import { TreeRepository } from "../repositories/tree.repository.js";
import { TreeAccessRepository } from "../repositories/treeAccess.repository.js";
import { sendEmail } from "../lib/email.js";
import { logger } from "../lib/logger.js";
import { getNativeDb } from "../lib/db.js";

const personRepo = new PersonRepository();
const treeRepo = new TreeRepository();
const treeAccessRepo = new TreeAccessRepository();

interface Issue {
  type: string;
  personId?: string;
  message: string;
}

async function getUserEmail(userId: string): Promise<string | null> {
  const db = getNativeDb();
  const user = await db.collection("user").findOne({ id: userId });
  return (user?.email as string | undefined) ?? null;
}

export const CronService = {
  async validateAllTrees(): Promise<{
    totalTrees: number;
    totalIssues: number;
    results: Array<{
      treeId: string;
      treeName: string;
      issueCount: number;
    }>;
  }> {
    const trees = await treeRepo.findAllIdsAndNames();
    const results: Array<{
      treeId: string;
      treeName: string;
      issueCount: number;
    }> = [];
    let totalIssues = 0;

    for (const tree of trees) {
      const treeId = tree._id.toString();
      const persons = await personRepo.findAllByTreeForGraph(treeId);
      const issues: Issue[] = [];
      const map = new Map(persons.map((p) => [p._id.toString(), p]));

      // 1. Orphan / gender / spouse-asymmetry checks
      for (const p of persons) {
        const pid = p._id.toString();

        if (p.fatherId && !map.has(p.fatherId.toString())) {
          issues.push({
            type: "ORPHAN_FATHER",
            personId: pid,
            message: `${p.name}: fatherId points to missing person`,
          });
        } else if (p.fatherId) {
          const father = map.get(p.fatherId.toString());
          if (father && father.gender !== "M") {
            issues.push({
              type: "GENDER_MISMATCH",
              personId: pid,
              message: `${p.name}: father "${father.name}" has gender ${father.gender}`,
            });
          }
        }

        if (p.motherId && !map.has(p.motherId.toString())) {
          issues.push({
            type: "ORPHAN_MOTHER",
            personId: pid,
            message: `${p.name}: motherId points to missing person`,
          });
        } else if (p.motherId) {
          const mother = map.get(p.motherId.toString());
          if (mother && mother.gender !== "F") {
            issues.push({
              type: "GENDER_MISMATCH",
              personId: pid,
              message: `${p.name}: mother "${mother.name}" has gender ${mother.gender}`,
            });
          }
        }

        for (const sid of p.spouseIds ?? []) {
          const sidStr = sid.toString();
          const spouse = map.get(sidStr);
          if (!spouse) {
            issues.push({
              type: "ORPHAN_SPOUSE",
              personId: pid,
              message: `${p.name}: spouseId points to missing person`,
            });
          } else if (
            !(spouse.spouseIds ?? []).some((s) => s.toString() === pid)
          ) {
            issues.push({
              type: "SPOUSE_ASYMMETRY",
              personId: pid,
              message: `${p.name} ↔ ${spouse.name}: spouse link is one-way`,
            });
          }
        }
      }

      // 2. Parent cycle check (iterative DFS on ancestor graph)
      const color = new Map<string, "white" | "gray" | "black">();
      const hasCycle = (startId: string): boolean => {
        const stack: Array<{ id: string; stage: "enter" | "exit" }> = [
          { id: startId, stage: "enter" },
        ];
        while (stack.length) {
          const { id, stage } = stack.pop()!;
          if (stage === "exit") {
            color.set(id, "black");
            continue;
          }
          const c = color.get(id) ?? "white";
          if (c === "gray") return true;
          if (c === "black") continue;
          color.set(id, "gray");
          stack.push({ id, stage: "exit" });
          const p = map.get(id);
          if (p?.fatherId)
            stack.push({ id: p.fatherId.toString(), stage: "enter" });
          if (p?.motherId)
            stack.push({ id: p.motherId.toString(), stage: "enter" });
        }
        return false;
      };

      for (const p of persons) {
        if (hasCycle(p._id.toString())) {
          issues.push({
            type: "PARENT_CYCLE",
            personId: p._id.toString(),
            message: `${p.name}: part of a parent cycle`,
          });
          break; // one report per tree is enough
        }
      }

      results.push({ treeId, treeName: tree.name, issueCount: issues.length });
      totalIssues += issues.length;

      // Email owner only if issues found
      if (issues.length > 0) {
        const ownerAccess = await treeAccessRepo.findOwner(treeId);
        if (!ownerAccess) continue;
        const email = await getUserEmail(ownerAccess.userId);
        if (!email) {
          logger.warn(
            { treeId, ownerUserId: ownerAccess.userId },
            "Owner email not found — skipping notification",
          );
          continue;
        }
        try {
          await sendEmail({
            to: email,
            subject: `Vansh: ${issues.length} data issue(s) in "${tree.name}"`,
            html: `
              <p>Namaste,</p>
              <p>We found <strong>${issues.length}</strong> data issue(s) in your tree "<strong>${tree.name}</strong>":</p>
              <ul>${issues
                .slice(0, 20)
                .map((i) => `<li>${i.message}</li>`)
                .join("")}</ul>
              <p>Please review and fix these in the app.</p>
              <p>— Vansh</p>
            `,
          });
        } catch (err) {
          logger.error({ err, treeId }, "Failed to email tree owner");
        }
      }
    }

    return { totalTrees: trees.length, totalIssues, results };
  },
};
