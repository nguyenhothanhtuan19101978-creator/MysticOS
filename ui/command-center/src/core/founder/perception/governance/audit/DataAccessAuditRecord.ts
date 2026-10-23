export interface DataAccessAuditRecord {

  source:
    "MYSTIC_EYE_GATEWAY";


  type:
    "DATA_ACCESS_AUDIT_RECORD";


  requestSource:
    "MYSTIC_EYE";


  target:
    "MYSTIC_BRAIN";


  result:
    "GRANTED"
    | "DENIED";


  authority:
    "CONTROLLED_OBSERVATION_ACCESS";


  timestamp:
    string;
}
