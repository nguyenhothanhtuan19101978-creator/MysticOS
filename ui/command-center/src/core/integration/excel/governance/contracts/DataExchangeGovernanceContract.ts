export interface DataExchangeGovernanceRequest {

  operation:
    | "IMPORT"
    | "EXPORT"
    | "SYNC";

  domain: string;

  source: string;

}


export interface DataExchangeGovernanceResult {

  allowed: boolean;

  reason: string;

  auditRequired: boolean;

}


export interface DataExchangeGovernanceContract {

  evaluate(
    request: DataExchangeGovernanceRequest
  ): Promise<DataExchangeGovernanceResult>;

}