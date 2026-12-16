import type { Graph, PathStep, RawEdge } from "./types.js";

/**
 * Find up to `limit` distinct paths from startId to targetId (BFS, no cycles).
 * Used for consanguinity detection (e.g., "married AND cousin").
 */
export function findAllPaths(
  graph: Graph,
  startId: string,
  targetId: string,
  limit = 5,
  maxDepth = 10
): PathStep[][] {
  if (startId === targetId) return [];
  const results: PathStep[][] = [];
  const queue: PathStep[][] = [[{ personId: startId, edge: null }]];
  const visitedAtDepth = new Map<string, number>();

  while (queue.length > 0 && results.length < limit) {
    const path = queue.shift()!;
    const depth = path.length;
    if (depth > maxDepth) continue;

    const currentId = path[path.length - 1]!.personId;
    const person = graph.byId.get(currentId);
    if (!person) continue;

    const neighbors = collectNeighbors(graph, person);
    for (const { toId, edge } of neighbors) {
      const key = `${toId}:${depth}`;
      if (visitedAtDepth.has(key)) continue;
      visitedAtDepth.set(key, depth);

      const newPath: PathStep[] = [...path, { personId: toId, edge }];
      if (toId === targetId) {
        results.push(newPath);
      } else {
        queue.push(newPath);
      }
    }
  }

  return results;
}

function collectNeighbors(graph: Graph, person: any): { toId: string; edge: RawEdge }[] {
  const out: { toId: string; edge: RawEdge }[] = [];
  if (person.fatherId) out.push({ toId: person.fatherId, edge: "F" });
  if (person.motherId) out.push({ toId: person.motherId, edge: "M" });
  for (const sid of person.spouseIds) {
    const spouse = graph.byId.get(sid);
    if (!spouse) continue;
    const edge: RawEdge = spouse.gender === "M" ? "H" : spouse.gender === "F" ? "W" : "P";
    out.push({ toId: sid, edge });
  }
  const children = graph.childrenOf.get(person._id) ?? [];
  for (const cid of children) {
    const child = graph.byId.get(cid);
    if (!child) continue;
    const edge: RawEdge = child.gender === "F" ? "D" : "S";
    out.push({ toId: cid, edge });
  }
  return out;
}