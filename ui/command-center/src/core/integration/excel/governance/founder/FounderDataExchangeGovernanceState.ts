export interface FounderDataExchangeGovernanceState {

  exchangeStatus:
    | "IDLE"
    | "READY"
    | "IMPORTING"
    | "EXPORTING"
    | "SYNCING"
    | "BLOCKED";


  visibleDomains: string[];


  lastSync: string;


  evidenceCount: number;


  governanceStatus:
    | "VALID"
    | "REVIEW"
    | "BLOCKED";

}