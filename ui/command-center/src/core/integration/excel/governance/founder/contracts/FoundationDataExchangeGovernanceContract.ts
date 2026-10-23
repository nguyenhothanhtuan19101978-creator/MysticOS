export interface FounderDataExchangeGovernanceState {

  pendingApprovals: number;

  activeImports: number;

  activeExports: number;

  lastAuditTimestamp?: string;

}


export interface FounderDataExchangeGovernanceContract {

  getState():
    Promise<FounderDataExchangeGovernanceState>;

}