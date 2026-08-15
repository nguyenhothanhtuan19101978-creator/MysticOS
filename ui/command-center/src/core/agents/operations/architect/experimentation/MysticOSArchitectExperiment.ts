export type MysticOSArchitectExperimentStatus =
    | "PROPOSED"
    | "AUTHORIZED"
    | "RUNNING"
    | "COMPLETED"
    | "REJECTED"
    | "FAILED";

export interface MysticOSArchitectExperiment {

    experimentId:string;

    cycleId:string;

    objective:string;

    hypothesis:string;

    baselineAlignment:number;

    expectedImprovement:number;

    capabilities:string[];

    risk:
        "LOW"
        | "MEDIUM"
        | "HIGH";

    status:
        MysticOSArchitectExperimentStatus;

    governanceRequired:boolean;

    createdAt:number;

}
