export interface OperationalImprovementRisk {

    riskId:string;

    category:string;

    severity:
        | "CRITICAL"
        | "HIGH"
        | "MEDIUM"
        | "LOW";

    description:string;

}
