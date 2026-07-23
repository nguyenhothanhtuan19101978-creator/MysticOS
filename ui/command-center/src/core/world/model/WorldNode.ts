export type WorldNodeType =
  | "workspace"
  | "project"
  | "file"
  | "folder"
  | "button"
  | "panel"
  | "terminal"
  | "menu"
  | "dialog"
  | "process"
  | "event"
  | "unknown";

export interface WorldNode {
  id: string;

  type: WorldNodeType;

  name: string;

  confidence: number;

  properties: Record<string, unknown>;

  createdAt: number;

  updatedAt: number;
}