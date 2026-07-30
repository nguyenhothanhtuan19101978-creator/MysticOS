import type {
  ReliabilityScore
} from "./ReliabilityScore";


export interface ConfidenceRecord {

  source:
    "MYSTIC_BRAIN";


  type:
    "CONFIDENCE_CALIBRATION_RECORD";


  pattern:
    string;


  evidenceCount:
    number;


  confidence:
    "LOW"
    | "MEDIUM"
    | "HIGH";


  reliability:
    ReliabilityScore;


  authority:
    "REASONING_ONLY";


  timestamp:
    string;

}
