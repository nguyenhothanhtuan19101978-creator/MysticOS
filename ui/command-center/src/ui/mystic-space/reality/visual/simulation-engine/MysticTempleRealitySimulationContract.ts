export type MysticRealityScenarioType =
    | "GROWTH"
    | "EVOLUTION"
    | "RECOVERY"
    | "STABILITY";


export interface MysticRealitySimulationInput {


    realityId:
    string;


    scenario:
    MysticRealityScenarioType;


    civilizationLevel:
    number;


    adaptationCapacity:
    number;


    governanceStrength:
    number;

}



export interface MysticRealitySimulationResult {


    realityId:
    string;


    scenario:
    MysticRealityScenarioType;


    successProbability:
    number;


    civilizationImpact:
    number;


    riskLevel:
    "LOW"
    | "MEDIUM"
    | "HIGH";


    timestamp:
    number;

}