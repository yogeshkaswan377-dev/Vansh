import type { Gender, PersonGraphNode, RelationResult } from "@vansh/shared-types";

export type RawEdge = "F" | "M" | "S" | "D" | "H" | "W" | "P";
export type SemanticEdge = "F" | "M" | "B" | "Z" | "S" | "D" | "H" | "W" | "P";

export interface GraphNode extends PersonGraphNode {
  dob?: string;
}

export interface Graph {
  byId: Map<string, GraphNode>;
  childrenOf: Map<string, string[]>; // parentId -> childIds
}

export interface PathStep {
  personId: string;
  edge: RawEdge | null; // null for the start step
}

export interface SemanticStep {
  personId: string;
  edge: SemanticEdge;
}

export type { Gender, PersonGraphNode, RelationResult };