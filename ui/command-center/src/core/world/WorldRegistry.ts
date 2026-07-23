import { WorldDatabase } from "./WorldDatabase";

export const worldRegistry = {
  database: new WorldDatabase(),
};

export type WorldId =
  | "command-center"
  | "knowledge-galaxy"
  | "legacy-library"
  | "ai-council"
  | "enterprise-city";

export interface WorldNode {
  id: WorldId;
  title: string;

  position: {
    x: number;
    y: number;
    z: number;
  };

  neighbors: WorldId[];
}

export const WorldRegistry: WorldNode[] = [
  {
    id: "command-center",
    title: "Command Center",
    position: { x: 0, y: 0, z: 0 },
    neighbors: [
      "knowledge-galaxy",
      "legacy-library",
      "ai-council",
      "enterprise-city",
    ],
  },
  {
    id: "knowledge-galaxy",
    title: "Knowledge Galaxy",
    position: { x: 120, y: 0, z: 0 },
    neighbors: ["command-center"],
  },
  {
    id: "legacy-library",
    title: "Legacy Library",
    position: { x: -120, y: 0, z: 0 },
    neighbors: ["command-center"],
  },
  {
    id: "ai-council",
    title: "AI Council",
    position: { x: 0, y: 0, z: 120 },
    neighbors: ["command-center"],
  },
  {
    id: "enterprise-city",
    title: "Enterprise City",
    position: { x: 0, y: 0, z: -120 },
    neighbors: ["command-center"],
  },
];