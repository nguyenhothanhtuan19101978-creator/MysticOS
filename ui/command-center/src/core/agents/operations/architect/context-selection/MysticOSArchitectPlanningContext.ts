export interface MysticOSArchitectPlanningContext {

    contextId:string;

    objective:string;

    operationalState:string;

    environmentSignals:string[];

    constraints:string[];

    requiredCapabilities:string[];

    riskTolerance:
        "LOW"
        | "MEDIUM"
        | "HIGH";

    createdAt:number;

}

export interface MysticOSArchitectStrategyContextMatch {

    strategyId:string;

    compatible:boolean;

    compatibilityScore:number;

    matchedCapabilities:string[];

    missingCapabilities:string[];

    reason:string;

}
