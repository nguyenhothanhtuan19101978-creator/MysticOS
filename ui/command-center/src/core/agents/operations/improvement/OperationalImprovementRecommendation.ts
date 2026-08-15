export interface OperationalImprovementRecommendation {

    recommendationId:string;

    targetCapability:string;

    rationale:string;

    priority:
        | "CRITICAL"
        | "HIGH"
        | "MEDIUM"
        | "LOW";

    expectedImpact:number;

    governanceRequired:boolean;

}
