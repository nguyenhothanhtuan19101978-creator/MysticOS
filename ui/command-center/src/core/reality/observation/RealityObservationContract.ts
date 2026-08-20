export const REALITY_OBSERVATION_CONTRACT_VERSION =
  "1.0" as const;


export type RealityObservationTarget =
  | "FILE"
  | "COMPONENT"
  | "ARCHITECTURE"
  | "RUNTIME";


export interface RealityObservationRequest {

  target:
    RealityObservationTarget;

  path:
    string;

  reason:
    string;

}


export interface RealityObservationArtifact {

  path:
    string;

  type:
    string;

  contentHash?:
    string;

}


export interface RealityObservationResult {

  success:
    boolean;

  request:
    RealityObservationRequest;

  artifacts:
    RealityObservationArtifact[];

  findings:
    string[];

  confidence:
    number;

}
