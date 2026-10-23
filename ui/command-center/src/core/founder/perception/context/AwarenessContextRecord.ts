export interface AwarenessContextRecord {
  source: "MYSTIC_EYE";
  type: "AWARENESS_CONTEXT_RECORD";

  context: {
    signalCount: number;
    state: "STABLE" | "CHANGING" | "EVOLVING";
  };

  timestamp: string;

  authority: "PERCEPTION_ONLY";
}
