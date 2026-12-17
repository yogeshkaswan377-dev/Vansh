import { useMemo } from "react";
import type { PersonDTO } from "@vansh/shared-types";
import type { Node, Edge } from "@xyflow/react";

const H_SPACING = 260;
const V_SPACING = 240;

export interface LayoutResult {
  nodes: Node[];
  edges: Edge[];
  positions: Map<string, { x: number; y: number }>;
}

/**
 * Generation-wise layout:
 * 1. Compute generation depth via BFS from roots (persons without parents)
 * 2. Propagate generation to spouses (same gen as partner)
 * 3. Group by generation, sort by parent x-position → children stay near parents
 * 4. Couples placed adjacent in same generation
 * 5. Parent-child edges + spouse heart edges
 */
export function useTreeLayout(
  persons: PersonDTO[] | undefined,
  selfId: string | null,
  selectedId: string | null
): LayoutResult {
  return useMemo(() => {
    if (!persons || persons.length === 0) {
      return { nodes: [], edges: [], positions: new Map() };
    }

    const byId = new Map(persons.map((p) => [p.id, p]));
    const childrenOf = new Map<string, string[]>();

    for (const p of persons) {
      if (p.fatherId) {
        childrenOf.set(p.fatherId, [
          ...(childrenOf.get(p.fatherId) ?? []),
          p.id,
        ]);
      }
      if (p.motherId) {
        childrenOf.set(p.motherId, [
          ...(childrenOf.get(p.motherId) ?? []),
          p.id,
        ]);
      }
    }

    /* 1. Generation via BFS */
    const gen = new Map<string, number>();
    const roots = persons.filter((p) => !p.fatherId && !p.motherId);

    if (roots.length === 0) {
      for (const p of persons) gen.set(p.id, 0);
    } else {
      for (const r of roots) gen.set(r.id, 0);
      const queue: string[] = roots.map((r) => r.id);
      const visited = new Set(queue);

      while (queue.length > 0) {
        const id = queue.shift()!;
        const kids = childrenOf.get(id) ?? [];
        for (const cid of kids) {
          const child = byId.get(cid);
          if (!child) continue;
          const fGen = child.fatherId
            ? gen.get(child.fatherId) ?? -1
            : -1;
          const mGen = child.motherId
            ? gen.get(child.motherId) ?? -1
            : -1;
          const cGen = Math.max(fGen, mGen, 0) + 1;
          if ((gen.get(cid) ?? -1) < cGen) {
            gen.set(cid, cGen);
            if (!visited.has(cid)) {
              visited.add(cid);
              queue.push(cid);
            }
          }
        }
      }
    }
    for (const p of persons) {
      if (!gen.has(p.id)) gen.set(p.id, 0);
    }

    /* 2. Spouse propagation */
    let changed = true;
    let safety = 0;
    while (changed && safety < 20) {
      changed = false;
      safety++;
      for (const p of persons) {
        const g = gen.get(p.id) ?? 0;
        for (const sid of p.spouseIds) {
          if (!byId.has(sid)) continue;
          const sg = gen.get(sid) ?? 0;
          if (sg < g) {
            gen.set(sid, g);
            changed = true;
          }
        }
      }
    }

    /* 3. Group by generation */
    const byGen = new Map<number, PersonDTO[]>();
    for (const p of persons) {
      const g = gen.get(p.id) ?? 0;
      if (!byGen.has(g)) byGen.set(g, []);
      byGen.get(g)!.push(p);
    }

    /* 4. Positions */
    const positions = new Map<string, { x: number; y: number }>();
    const sortedGens = [...byGen.keys()].sort((a, b) => a - b);

    for (const g of sortedGens) {
      const members = byGen.get(g)!;

      // Sort by parent's x position
      members.sort((a, b) => {
        const ax = parentAvgX(a, positions);
        const bx = parentAvgX(b, positions);
        if (ax !== bx) return ax - bx;
        return a.name.localeCompare(b.name);
      });

      // Group into spouse units
      const placed = new Set<string>();
      const units: PersonDTO[][] = [];

      for (const p of members) {
        if (placed.has(p.id)) continue;
        const unit: PersonDTO[] = [p];
        placed.add(p.id);
        // Find spouse in same generation
        const spouse = members.find(
          (s) => !placed.has(s.id) && p.spouseIds.includes(s.id)
        );
        if (spouse) {
          unit.push(spouse);
          placed.add(spouse.id);
        }
        units.push(unit);
      }

      // Sort units by parent position
      units.sort((a, b) => parentAvgX(a[0]!, positions) - parentAvgX(b[0]!, positions));

      // Compute total width to center
      let totalWidth = 0;
      for (const u of units) {
        totalWidth += u.length === 1 ? H_SPACING : H_SPACING * 2;
      }
      let xCursor = -totalWidth / 2;

      for (const u of units) {
        const y = g * V_SPACING;
        if (u.length === 1) {
          positions.set(u[0]!.id, { x: xCursor, y });
          xCursor += H_SPACING;
        } else {
          positions.set(u[0]!.id, { x: xCursor, y });
          positions.set(u[1]!.id, { x: xCursor + H_SPACING, y });
          xCursor += H_SPACING * 2;
        }
      }
    }

    /* 5. Nodes + Edges */
    const nodes: Node[] = persons.map((p) => ({
      id: p.id,
      type: "person",
      position: positions.get(p.id) ?? { x: 0, y: 0 },
      data: {
        person: p,
        isSelf: p.id === selfId,
        isSelected: p.id === selectedId,
      },
    }));

    const edges: Edge[] = [];
    const edgeSet = new Set<string>();

    // Parent-child edges
    for (const p of persons) {
      const parents: [string | undefined, "father" | "mother"][] = [
        [p.fatherId, "father"],
        [p.motherId, "mother"],
      ];
      for (const [pid, role] of parents) {
        if (!pid) continue;
        const eid = `${pid}->${p.id}:${role}`;
        if (edgeSet.has(eid)) continue;
        edgeSet.add(eid);
        edges.push({
          id: eid,
          source: pid,
          target: p.id,
          type: "smoothstep",
          style: { stroke: "#cbd5e1", strokeWidth: 1.5 },
        });
      }
    }

    // Spouse edges (heart)
    for (const p of persons) {
      for (const sid of p.spouseIds) {
        const pairKey = [p.id, sid].sort().join(":");
        if (edgeSet.has(pairKey)) continue;
        edgeSet.add(pairKey);
        edges.push({
          id: `spouse:${pairKey}`,
          source: p.id,
          target: sid,
          type: "straight",
          label: "♥",
          labelStyle: { fill: "#e11d48", fontWeight: 700, fontSize: 16 },
          style: { stroke: "#e11d48", strokeWidth: 2, strokeDasharray: "4 4" },
        });
      }
    }

    return { nodes, edges, positions };
  }, [persons, selfId, selectedId]);
}

function parentAvgX(
  p: PersonDTO,
  positions: Map<string, { x: number; y: number }>
): number {
  const xs: number[] = [];
  if (p.fatherId && positions.has(p.fatherId))
    xs.push(positions.get(p.fatherId)!.x);
  if (p.motherId && positions.has(p.motherId))
    xs.push(positions.get(p.motherId)!.x);
  if (xs.length === 0) return 0;
  return xs.reduce((a, b) => a + b, 0) / xs.length;
}