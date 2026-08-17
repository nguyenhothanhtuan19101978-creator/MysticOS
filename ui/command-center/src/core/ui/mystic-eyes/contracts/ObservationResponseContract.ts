export interface ObservationResponseContract {

  surfaceId: string;

  realityState:
    | "MATCH"
    | "DEGRADED"
    | "FAILED";

  anomalies: string[];

  evidence: string[];

}
