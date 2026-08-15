import type {
    MysticOSArchitectStrategyLifecycleState
} from "../strategy-lifecycle/MysticOSArchitectStrategyLifecycle";

export interface MysticOSArchitectPortfolioStrategy {

    strategyId:string;

    capabilities:string[];

    lifecycle:
        MysticOSArchitectStrategyLifecycleState;

    healthScore:number;

    averageAlignment:number;

    risk:
        "LOW"
        | "MEDIUM"
        | "HIGH";

}

export interface MysticOSArchitectStrategyPortfolio {

    totalStrategies:number;

    activeStrategies:number;

    degradedStrategies:number;

    suspendedStrategies:number;

    retiredStrategies:number;

    capabilityCoverage:
        Record<string,number>;

    uniqueCapabilities:string[];

    coverageScore:number;

    diversityScore:number;

    concentrationRisk:number;

    blindSpotCapabilities:string[];

    healthScore:number;

    generatedAt:number;

}
