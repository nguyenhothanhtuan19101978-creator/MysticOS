/**
 * MCK-TEMPLE-EYE-001-C
 *
 * Mystic Eye Observation Contract
 *
 * Eye observes.
 * Brain decides.
 */

export const MYSTIC_EYE_OBSERVATION_SCHEMA =
  "MCK-TEMPLE-EYE-001-C";


export type MysticEyeObservationSource =
  | "CODE_DISCOVERY"
  | "RUNTIME"
  | "REALITY";


export interface MysticEyeObservationContract {

  id: string;

  source:
    MysticEyeObservationSource;


  filePath:
    string;


  fileName:
    string;


  contentHash:
    string;


  architectureRole:
    string | null;


  observedAt:
    number;

}