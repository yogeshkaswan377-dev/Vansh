import type { Graph, PathStep, SemanticEdge, SemanticStep } from "./types.js";

/**
 * Convert raw BFS path → semantic path.
 *
 * Rule: an UP edge (F/M) followed by a DOWN edge (S/D) that isn't backtracking
 * (BFS shortest path never backtracks) means a sibling. Collapse to B or Z
 * based on the target's gender.
 *
 * Example: [F, F, S] (grandfather's son) → [F, B] (father's brother).
 */
export function toSemanticSteps(
  graph: Graph,
  rawSteps: PathStep[]
): SemanticStep[] {
  const out: SemanticStep[] = [];
  let i = 1; // skip start

  while (i < rawSteps.length) {
    const cur = rawSteps[i]!;
    const edge = cur.edge!;

    if (i + 1 < rawSteps.length) {
      const next = rawSteps[i + 1]!;
      const nextEdge = next.edge!;
      const isUp = edge === "F" || edge === "M";
      const isDown = nextEdge === "S" || nextEdge === "D";
      if (isUp && isDown) {
        const targetNode = graph.byId.get(next.personId);
        const gender = targetNode?.gender ?? "O";
        out.push({
          personId: next.personId,
          edge: gender === "F" ? "Z" : "B",
        });
        i += 2;
        continue;
      }
    }

    out.push({ personId: cur.personId, edge: edge as SemanticEdge });
    i += 1;
  }

  return out;
}

/** Canonical string key for a semantic path: "F>B>S" */
export function semanticKey(steps: SemanticStep[]): string {
  return steps.map((s) => s.edge).join(">");
}