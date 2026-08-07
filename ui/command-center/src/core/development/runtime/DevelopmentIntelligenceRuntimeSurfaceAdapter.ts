/**
 * MCK-AUTO-021.5
 *
 * Development Intelligence Runtime Surface Adapter v0.1
 */

import type {
  DevelopmentRuntimeCommandResult,
} from "./DevelopmentIntelligenceRuntimeCommandHandler";


import type {
  DevelopmentRuntimeSurfaceState,
} from "./DevelopmentIntelligenceRuntimeSurfaceContract";


export class DevelopmentIntelligenceRuntimeSurfaceAdapter {


  adapt(
    result:
      DevelopmentRuntimeCommandResult,

  ):
    DevelopmentRuntimeSurfaceState {


    return {

      module:
        result.command,

      status:
        result.status,

      contextId:
        "runtime-context",

      governance:
        "APPROVED",

      payload:
        result.data,
    };
  }
}