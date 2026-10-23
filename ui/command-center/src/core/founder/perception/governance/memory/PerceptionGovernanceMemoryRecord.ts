export interface PerceptionGovernanceMemoryRecord {

  source:
    "MYSTIC_EYE";


  type:
    "PERCEPTION_GOVERNANCE_MEMORY_RECORD";


  policyState:
    "ACTIVE"
    | "CHANGED";


  lastDecision:
    "GRANTED"
    | "DENIED";


  authority:
    "GOVERNANCE_MEMORY_ONLY";


  timestamp:
    string;

}
