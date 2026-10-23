export type AttentionLevel =
  | "LOW"
  | "MEDIUM"
  | "HIGH";

export interface AttentionState {
  level: AttentionLevel;
  intensity: number;
  timestamp: string;
}
