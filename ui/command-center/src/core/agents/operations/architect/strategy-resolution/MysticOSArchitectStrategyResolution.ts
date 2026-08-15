export type MysticOSArchitectStrategyRisk =
    | "LOW"
    | "MEDIUM"
    | "HIGH";

export type MysticOSArchitectConflictLevel =
    | "NONE"
    | "SOFT"
    | "HARD";

export interface MysticOSArchitectStrategyResolution {

    strategyId:string;

    selected:boolean;

    score:number;

    risk:
        MysticOSArchitectStrategyRisk;

    conflict:
        MysticOSArchitectConflictLevel;

    reason:string;

}
