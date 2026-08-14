export type DecisionEvidenceLevel =
    | "INFO"
    | "WARNING"
    | "CRITICAL";


export interface OperationalDecisionEvidence {


    evidenceId:string;


    routeId:string;


    level:
        DecisionEvidenceLevel;


    stateSnapshot:string;


    anomalyReference:string;


    forecastReference:string;


    recommendation:string;


    confidence:number;


    generatedAt:string;

}
