export type MysticOSArchitectRiskLevel =
    | "LOW"
    | "MEDIUM"
    | "HIGH"
    | "CRITICAL";

export interface MysticOSArchitectRiskSignal {

    riskId:string;

    pairId:string;

    capabilityId:string;

    sourceMemoryIds:string[];

    riskPattern:string;

    probability:number;

    impact:number;

    level:MysticOSArchitectRiskLevel;

    explanation:string;

    createdAt:number;

    sealed:boolean;

}
