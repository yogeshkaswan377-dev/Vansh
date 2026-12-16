import type { PersonGraphNode, RelationResult } from "@vansh/shared-types";
import type { SemanticStep, Graph } from "./types.js";
import { semanticKey } from "./semantic.js";

/**
 * Generate a descriptive fallback when no direct term exists.
 * Example: "F>B>S>S" → "Aapke Chacha ke bete ka beta".
 */
export function fallbackResult(
  target: PersonGraphNode,
  steps: SemanticStep[],
  graph: Graph
): Omit<RelationResult, "alternates"> {
  const parts: string[] = ["Aapke"];

  for (let i = 0; i < steps.length; i++) {
    const edge = steps[i]!.edge;
    const node = graph.byId.get(steps[i]!.personId);
    const gender = node?.gender ?? "O";

    if (edge === "F") parts.push("Papa");
    else if (edge === "M") parts.push("Maa");
    else if (edge === "B") parts.push(gender === "F" ? "bahen" : "bhai");
    else if (edge === "Z") parts.push("bahen");
    else if (edge === "S") parts.push(gender === "F" ? "beti" : "beta");
    else if (edge === "D") parts.push("beti");
    else if (edge === "H") parts.push("pati");
    else if (edge === "W") parts.push("patni");
    else if (edge === "P") parts.push("partner");
  }

  const pathKey = semanticKey(steps);

  return {
    primaryLabel: target.name,
    primaryPath: pathKey,
    description: parts.join(" ke ").replace(/ ke bahen$/, " ki bahen").replace(/ ke beta$/, " ka beta").replace(/ ke beti$/, " ki beti"),
    address: `${target.name} ji`,
    hasDirectTerm: false,
    confidence: "low",
    warnings: ["No direct Hindi term found — using description"],
  };
}