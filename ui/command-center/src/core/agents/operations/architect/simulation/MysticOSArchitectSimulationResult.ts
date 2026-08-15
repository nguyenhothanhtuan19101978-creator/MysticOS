export interface MysticOSArchitectSimulationResult {

    simulationId:string;

    scenarioId:string;

    expectedValue:number;

    riskAdjustedValue:number;

    recommendation:
        "PREFERRED"
        | "VIABLE"
        | "REJECTED";

    explanation:string;

    createdAt:number;

    sealed:boolean;

}
