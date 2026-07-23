import type { WorldNode } from "./WorldNode";
import type { WorldRelation } from "./WorldRelation";
export interface WorldState {
  id: string;

  timestamp: number;

  nodes: WorldNode[];

  relations: WorldRelation[];
}