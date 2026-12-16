import type { Graph, PathStep, RawEdge } from "./types.js";

/**
 * BFS shortest path from startId to targetId.
 * Returns array of PathSteps (including start with edge:null), or null if unreachable.
 */
export function bfsShortestPath(
  graph: Graph,
  startId: string,
  targetId: string
): PathStep[] | null {
  if (startId === targetId) return [{ personId: startId, edge: null }];

  const visited = new Set<string>([startId]);
  const queue: PathStep[][] = [[{ personId: startId, edge: null }]];

  while (queue.length > 0) {
    const path = queue.shift()!;
    const currentId = path[path.length - 1]!.personId;
    const person = graph.byId.get(currentId);
    if (!person) continue;

    const neighbors = getNeighbors(graph, person);

    for (const { toId, edge } of neighbors) {
      if (visited.has(toId)) continue;
      visited.add(toId);
      const newPath: PathStep[] = [...path, { personId: toId, edge }];
      if (toId === targetId) return newPath;
      queue.push(newPath);
    }
  }

  return null;
}

function getNeighbors(
  graph: Graph,
  person: Graph["byId"] extends Map<string, infer N> ? N : never
): { toId: string; edge: RawEdge }[] {
  const out: { toId: string; edge: RawEdge }[] = [];

  if (person.fatherId) out.push({ toId: person.fatherId, edge: "F" });
  if (person.motherId) out.push({ toId: person.motherId, edge: "M" });

  for (const sid of person.spouseIds) {
    const spouse = graph.byId.get(sid);
    if (!spouse) continue;
    const edge: RawEdge =
      spouse.gender === "M" ? "H" : spouse.gender === "F" ? "W" : "P";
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