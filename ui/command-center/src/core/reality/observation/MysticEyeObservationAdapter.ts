import type {
  RealityObservationRequest,
  RealityObservationResult,
} from "./RealityObservationContract";

import type {
  RealityObservationService,
} from "./RealityObservationService";


/**
 * Bridge between:
 *
 * Operational Reality
 *        |
 *        v
 * Mystic Eyes
 *
 * This adapter owns orchestration only.
 *
 * It does NOT contain:
 * - learning
 * - decision
 * - matrix
 * - memory
 */


export interface MysticEyeObservationEngine {


  inspect(
    request:
      RealityObservationRequest,
  ):
    Promise<RealityObservationResult>;

}



export class MysticEyeObservationAdapter
implements RealityObservationService {


  private readonly eye:
    MysticEyeObservationEngine;


  constructor(
    eye:
      MysticEyeObservationEngine,
  ){

    this.eye = eye;

  }



  async observe(
    request:
      RealityObservationRequest,

  ):
    Promise<RealityObservationResult> {


    return this.eye.inspect(
      request,
    );

  }

}
