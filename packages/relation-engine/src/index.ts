import type {
  Gender,
  PersonGraphNode,
  RelationResult,
} from "@vansh/shared-types";
import { buildGraph } from "./graph.js";
import { bfsShortestPath } from "./bfs.js";
import { findAllPaths } from "./bfs-multi.js";
import { toSemanticSteps, semanticKey } from "./semantic.js";
import { findNamingEntry, NEUTRAL_OVERRIDES } from "./naming.js";
import { fallbackResult } from "./fallback.js";
import type { Graph, SemanticStep } from "./types.js";

export const RELATION_ENGINE_VERSION = "0.2.0";

export interface CalculateOptions {
  selfId: string;
  targetId: string;
  persons: PersonGraphNode[];
  maxAlternates?: number;
}

export function calculateRelation(opts: CalculateOptions): RelationResult | null {
  const { selfId, targetId, persons, maxAlternates = 3 } = opts;
  if (selfId === targetId) return null;

  const graph = buildGraph(persons);
  if (!graph.byId.has(selfId) || !graph.byId.has(targetId)) return null;

  // Primary shortest path
  const rawPath = bfsShortestPath(graph, selfId, targetId);
  if (!rawPath) return null;

  const semanticSteps = toSemanticSteps(graph, rawPath);
  const primary = resolveSemantic(
    graph,
    graph.byId.get(selfId)!,
    graph.byId.get(targetId)!,
    semanticSteps
  );

  // Multi-path alternates (consanguinity)
  const allRaw = findAllPaths(graph, selfId, targetId, maxAlternates + 1);
  const alternates: RelationResult[] = [];
  for (const raw of allRaw) {
    const altSem = toSemanticSteps(graph, raw);
    const altKey = semanticKey(altSem);
    if (altKey === primary.primaryPath) continue; // skip the primary
    const altRes = resolveSemantic(
      graph,
      graph.byId.get(selfId)!,
      graph.byId.get(targetId)!,
      altSem
    );
    alternates.push({ ...altRes, alternates: [] });
    if (alternates.length >= maxAlternates) break;
  }

  return { ...primary, alternates };
}

function resolveSemantic(
  graph: Graph,
  start: PersonGraphNode,
  target: PersonGraphNode,
  steps: SemanticStep[]
): Omit<RelationResult, "alternates"> {
  const key = semanticKey(steps);

  // 'Late' prefix handling (only on direct terms)
  const deceasedPrefix = target.isDeceased ? "Late " : "";

  // Neutral gender handling for 'O'
  if (target.gender === "O") {
    const neutral = NEUTRAL_OVERRIDES[key];
    if (neutral) {
      return {
        primaryLabel: neutral,
        primaryPath: key,
        description: `Aapke ${neutral.toLowerCase()}`,
        address: `${target.name} ji`,
        hasDirectTerm: true,
        confidence: "high",
        warnings: [],
      };
    }
    // No neutral direct term → fallback (no "Late" prefix, only 🕯️ icon)
    const fb = fallbackResult(target, steps, graph);
    return { ...fb, primaryPath: key };
  }

  // Normal gendered lookup
  const entry = findNamingEntry(key, target.gender);
  if (!entry) {
    const fb = fallbackResult(target, steps, graph);
    return { ...fb, primaryPath: key };
  }

  const resolved = entry.resolve({ target, start, steps, graph });

  // Apply "Late " prefix ONLY when hasDirectTerm === true
  if (target.isDeceased && resolved.hasDirectTerm) {
    resolved.primaryLabel = `Late ${resolved.primaryLabel}`;
  }

  return resolved;
}

export { buildGraph, bfsShortestPath, findAllPaths, toSemanticSteps, semanticKey };
export type { Graph, SemanticStep, PersonGraphNode, RelationResult };