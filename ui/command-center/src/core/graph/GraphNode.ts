import type { GraphStatus } from "./GraphState";

export interface GraphNode {
  id: string;

  label: string;

  type: string;

  status: GraphStatus;
}