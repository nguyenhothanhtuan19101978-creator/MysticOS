/**
 * MCK-AUTO-019.5
 *
 * Development Governance Surface Adapter v0.1
 */

import type {
  DevelopmentGovernanceCommandResult,
} from "./DevelopmentGovernanceCommandContract";


export interface DevelopmentGovernanceSurfaceState {

  module: string;

  status: string;

  data: unknown;
}


export class DevelopmentGovernanceSurfaceAdapter {


  adapt(
    result:
      DevelopmentGovernanceCommandResult,

  ):
    DevelopmentGovernanceSurfaceState {


    return {

      module:
        "DEVELOPMENT_GOVERNANCE_INTELLIGENCE",

      status:
        result.success
          ? "READY"
          : "FAILED",

      data:
        result.payload,
    };
  }
}