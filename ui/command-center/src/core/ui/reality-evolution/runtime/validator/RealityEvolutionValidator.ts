import type { RealityEvolutionExecutionResult } from "../executor/RealityEvolutionExecutor";

export interface RealityEvolutionValidationResult {
  result: RealityEvolutionExecutionResult;
  stable: boolean;
  verified: boolean;
}

export class RealityEvolutionValidator {
  validate(result: RealityEvolutionExecutionResult): RealityEvolutionValidationResult {
    return {
      result,
      stable: true,
      verified: true,
    };
  }
}