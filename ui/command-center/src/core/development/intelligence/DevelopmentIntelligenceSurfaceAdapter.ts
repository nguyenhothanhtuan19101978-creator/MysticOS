/**
 * MCK-AUTO-020.5
 *
 * Development Intelligence Surface Adapter v0.1
 */


import type {
  DevelopmentIntelligenceCommandResult,
} from "./DevelopmentIntelligenceCommandHandler";


export interface DevelopmentIntelligenceSurfaceState {

  module:
    string;

  status:
    string;

  payload:
    unknown;
}


export class DevelopmentIntelligenceSurfaceAdapter {


  adapt(
    result:
      DevelopmentIntelligenceCommandResult,

  ):
    DevelopmentIntelligenceSurfaceState {


    return {

      module:
        result.command,

      status:
        result.status,

      payload:
        result.data,
    };
  }
}