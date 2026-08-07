/**
 * MCK-AUTO-017.5
 *
 * Development Memory Surface Adapter v0.1
 *
 * Bridges memory intelligence
 * into Command Center presentation.
 */

import type {
  DevelopmentMemoryCommandResult,
} from "./DevelopmentMemoryCommandContract";

export interface DevelopmentMemorySurfaceState {
  module: string;

  status: string;

  data: unknown;
}

export class DevelopmentMemorySurfaceAdapter {
  adapt(
    result: DevelopmentMemoryCommandResult,
  ): DevelopmentMemorySurfaceState {
    return {
      module:
        "DEVELOPMENT_MEMORY_INTELLIGENCE",

      status:
        result.success
          ? "READY"
          : "FAILED",

      data:
        result.payload,
    };
  }
}