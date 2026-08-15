import type {
    MysticOSArchitectStrategy
} from "../strategy/MysticOSArchitectStrategy";

export interface MysticOSArchitectStrategyGuidance {

    strategyId:string;

    applied:boolean;

    confidence:
        "CANDIDATE"
        | "EMERGING"
        | "ESTABLISHED";

    reason:string;

    recommendedCapabilities:string[];

    evidenceCycles:string[];

}
