export interface PerceptionMemoryRecord {

  source: "MYSTIC_EYE";

  type:
    "PERCEPTION_MEMORY_RECORD";

  contextId: string;

  state:
    "STABLE"
    | "CHANGING"
    | "EVOLVING";

  timestamp: string;

  authority:
    "PERCEPTION_ONLY";
}
