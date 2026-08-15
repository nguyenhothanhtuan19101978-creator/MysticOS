export type MysticOSArchitectScenarioType =
    | "BASELINE"
    | "ALTERNATIVE"
    | "CONSERVATIVE"
    | "AGGRESSIVE";

export interface MysticOSArchitectCounterfactualScenario {

    scenarioId:string;

    pairId:string;

    capabilityId:string;

    proposalId:string;

    type:MysticOSArchitectScenarioType;

    strategy:string;

    assumptions:string[];

    predictedBenefits:number;

    predictedRisk:number;

    reversibility:number;

    confidence:number;

    createdAt:number;

    sealed:boolean;

}
