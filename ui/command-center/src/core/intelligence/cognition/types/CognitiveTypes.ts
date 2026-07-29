/**
 * MysticOS Cognitive Foundation
 *
 * Shared primitive types for:
 * - Mystic Eye
 * - Mystic Brain
 * - Cognitive Pipeline
 *
 * This file contains definitions only.
 * No runtime logic.
 */

export type ConfidenceScore = number;

export type ImportanceLevel =
  | "low"
  | "medium"
  | "high"
  | "critical";

export type SecurityLevel =
  | "public"
  | "internal"
  | "restricted"
  | "founder_only";

export type CognitiveSource =
  | "runtime_vision"
  | "architecture_vision"
  | "memory_vision"
  | "external_vision"
  | "system";

export type CognitiveCategory =
  | "system_health"
  | "architecture"
  | "memory"
  | "performance"
  | "security"
  | "unknown";
