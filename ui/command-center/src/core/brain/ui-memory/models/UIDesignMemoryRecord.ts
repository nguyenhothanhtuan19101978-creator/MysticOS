export interface UIDesignMemoryRecord {
  id: string;
  category:
    | "DESIGN"
    | "DECISION"
    | "OBSERVATION"
    | "EVOLUTION";

  content: unknown;

  timestamp: string;
}
