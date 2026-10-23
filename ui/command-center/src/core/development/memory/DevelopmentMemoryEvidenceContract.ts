/**
 * MCK-AUTO-017.4
 *
 * Development Memory Evidence Contract v0.1
 *
 * Defines evidence references attached
 * to development memory.
 */

export type DevelopmentMemoryEvidenceType =
  | "commit"
  | "test"
  | "build"
  | "architecture_scan"
  | "runtime_observation"
  | "decision_record";

export interface DevelopmentMemoryEvidenceRecord {
  id: string;

  type: DevelopmentMemoryEvidenceType;

  source: string;

  summary: string;

  timestamp: string;

  confidence?: number;
}
