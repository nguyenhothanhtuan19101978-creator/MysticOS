import type {
  RealityObservationRequest,
  RealityObservationResult,
} from "./RealityObservationContract";


export interface RealityObservationService {

  observe(
    request:
      RealityObservationRequest,
  ):
    Promise<RealityObservationResult>;

}
