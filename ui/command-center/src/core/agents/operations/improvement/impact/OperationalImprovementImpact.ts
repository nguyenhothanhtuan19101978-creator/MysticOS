export interface OperationalImprovementImpact {

    recommendationId:string;

    expectedBenefit:number;

    expectedRisk:number;

    implementationCost:number;

    confidence:number;

    impactLevel:
        | "CRITICAL"
        | "HIGH"
        | "MEDIUM"
        | "LOW";

}
