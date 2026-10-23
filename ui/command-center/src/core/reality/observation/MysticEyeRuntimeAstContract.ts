/**
 * MCK-TEMPLE-EYE-003-A
 *
 * Mystic Eye Runtime AST Observation Contract
 *
 * Responsibility:
 * - Describe observed runtime AST reality
 * - No decision
 * - No learning
 * - No matrix
 * - No repair
 *
 * Owner:
 * Mystic Eye Observation Layer
 */

export const MYSTIC_EYE_RUNTIME_AST_SCHEMA_VERSION =
  "1.0" as const;


export type MysticEyeRuntimeSignalType =
  | "COMPONENT"
  | "HOOK"
  | "STATE"
  | "EVENT"
  | "EFFECT"
  | "UNKNOWN";


export interface MysticEyeRuntimeSignal {

  type:
    MysticEyeRuntimeSignalType;

  name:
    string;

  location?:
    string;

}



export interface MysticEyeRuntimeAstObservation {

  schemaVersion:
    typeof MYSTIC_EYE_RUNTIME_AST_SCHEMA_VERSION;


  filePath:
    string;


  language:
    string;


  imports:
    string[];


  exports:
    string[];


  components:
    string[];


  hooks:
    string[];


  runtimeSignals:
    MysticEyeRuntimeSignal[];

}
