export interface MysticOSArchitectRiskAssessment {

    assessmentId:string;

    pairId:string;

    capabilityId:string;

    proposalId:string;

    signals:string[];

    aggregateProbability:number;

    aggregateImpact:number;

    level:
        "LOW"
        | "MEDIUM"
        | "HIGH"
        | "CRITICAL";

    mitigationRequired:boolean;

    governanceEscalationRequired:boolean;

    sealed:boolean;

}
