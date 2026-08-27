export interface FounderDataExchangeGovernanceState {

  exchangeMode:
    | "IMPORT"
    | "EXPORT"
    | "SYNC";

  lastSync: string;

  evidenceCount: number;

  governanceStatus:
    | "VALID"
    | "REVIEW"
    | "BLOCKED";
}