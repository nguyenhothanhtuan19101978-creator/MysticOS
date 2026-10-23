/**
 * MCK-AUTO-018.5
 *
 * Development Learning Surface Adapter v0.1
 *
 * Bridges learning intelligence
 * into Command Center.
 */

import type {
  DevelopmentLearningCommandResult,
} from "./DevelopmentLearningCommandContract";

export interface DevelopmentLearningSurfaceState {

  module: string;

  status: string;

  data: unknown;
}

export class DevelopmentLearningSurfaceAdapter {

  adapt(
    result: DevelopmentLearningCommandResult,
  ): DevelopmentLearningSurfaceState {

    return {
      module:
        "DEVELOPMENT_LEARNING_INTELLIGENCE",

      status:
        result.success
          ? "READY"
          : "FAILED",

      data:
        result.payload,
    };
  }
}