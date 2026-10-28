export type UiSpatialZone =
  | "FOUNDER_SPACE"
  | "INTELLIGENCE_SPACE"
  | "RUNTIME_SPACE"
  | "CONSTITUTION_SPACE"
  | "MEMORY_SPACE"
  | "AGENT_SPACE"
  | "UNKNOWN_SPACE";

export interface UiSpatialComposition {
  artifact: string;
  zone: UiSpatialZone;
  confidence: number;
}