/**
 * MCK-100.9.7
 *
 * Execution Runtime Command Integration Evidence Validation v0.1
 *
 * Validates command execution evidence boundary.
 */

import type {
  ExecutionRuntimeCommandResult,
} from "./ExecutionRuntimeCommandContract";


export interface ExecutionRuntimeCommandEvidenceValidationResult {
  valid: boolean;

  reason?: string;
}


export class ExecutionRuntimeCommandEvidenceValidator {
  validate(
    result: ExecutionRuntimeCommandResult,
  ): ExecutionRuntimeCommandEvidenceValidationResult {

    if (!result.accepted) {
      return {
        valid: false,
        reason: "Command was not accepted.",
      };
    }

    if (!result.evidence) {
      return {
        valid: false,
        reason: "Execution evidence is missing.",
      };
    }

    if (!result.evidence.evidenceId) {
      return {
        valid: false,
        reason: "Evidence id is missing.",
      };
    }

    return {
      valid: true,
    };
  }
}