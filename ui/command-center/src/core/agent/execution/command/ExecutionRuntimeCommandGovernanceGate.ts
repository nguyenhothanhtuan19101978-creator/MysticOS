/**
 * MCK-100.9.8
 *
 * Execution Runtime Command Governance Alignment v0.1
 *
 * Provides governance decision boundary
 * before execution runtime progression.
 */

import type {
  ExecutionRuntimeCommandResult,
} from "./ExecutionRuntimeCommandContract";


export type ExecutionRuntimeCommandGovernanceDecision =
  | "APPROVED"
  | "BLOCKED";


export interface ExecutionRuntimeCommandGovernanceResult {
  decision: ExecutionRuntimeCommandGovernanceDecision;

  reason: string;
}


export class ExecutionRuntimeCommandGovernanceGate {

  evaluate(
    result: ExecutionRuntimeCommandResult,
  ): ExecutionRuntimeCommandGovernanceResult {

    if (!result.accepted) {
      return {
        decision: "BLOCKED",
        reason: "Command was not accepted.",
      };
    }

    if (!result.evidence) {
      return {
        decision: "BLOCKED",
        reason: "Execution evidence unavailable.",
      };
    }

    return {
      decision: "APPROVED",
      reason:
        "Command execution passed governance alignment.",
    };
  }
}