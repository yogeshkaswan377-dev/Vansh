import type { Graph, GraphNode } from "./types.js";

export function buildGraph(persons: GraphNode[]): Graph {
  const byId = new Map<string, GraphNode>();
  const childrenOf = new Map<string, string[]>();

  for (const p of persons) {
    byId.set(p._id, p);
  }

  for (const p of persons) {
    if (p.fatherId) {
      const arr = childrenOf.get(p.fatherId) ?? [];
      arr.push(p._id);
      childrenOf.set(p.fatherId, arr);
    }
    if (p.motherId) {
      const arr = childrenOf.get(p.motherId) ?? [];
      arr.push(p._id);
      childrenOf.set(p.motherId, arr);
    }
  }

  return { byId, childrenOf };
}