export type SceneId =
  | "command-center"
  | "knowledge-galaxy"
  | "legacy-library"
  | "ai-council"
  | "enterprise-city";

export interface SceneDefinition {
  id: SceneId;
  title: string;
  description: string;
}

export const SceneRegistry: SceneDefinition[] = [
  {
    id: "command-center",
    title: "Command Center",
    description: "Main operating hub"
  },
  {
    id: "knowledge-galaxy",
    title: "Knowledge Galaxy",
    description: "Knowledge universe"
  },
  {
    id: "legacy-library",
    title: "Legacy Library",
    description: "Historical archive"
  },
  {
    id: "ai-council",
    title: "AI Council",
    description: "Council of AI"
  },
  {
    id: "enterprise-city",
    title: "Enterprise City",
    description: "Business operations"
  }
];