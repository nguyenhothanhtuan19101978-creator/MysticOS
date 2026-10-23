/**
 * MCK-TEMPLE-EYE-002-A
 *
 * Mystic Eye Observation Bus Contract
 *
 * Boundary:
 * Mystic Eye -> Reality Observation Bus
 */


export const MYSTIC_EYE_OBSERVATION_BUS_VERSION =
  "1.0" as const;



export type MysticEyeObservationType =
  | "CODE_STRUCTURE"
  | "FILE_DISCOVERY"
  | "ARCHITECTURE_STATE"
  | "RUNTIME_OBSERVATION"
  | "REALITY_SIGNAL";



export interface MysticEyeObservationPayload {

  sourceFile?: string;

  module?: string;

  detectedNodes?: string[];

  metadata?: Record<string, unknown>;

}



export interface MysticEyeObservationEvent {


  id:
    string;


  version:
    typeof MYSTIC_EYE_OBSERVATION_BUS_VERSION;


  source:
    "MYSTIC_EYE";


  type:
    MysticEyeObservationType;


  timestamp:
    number;


  payload:
    MysticEyeObservationPayload;

}