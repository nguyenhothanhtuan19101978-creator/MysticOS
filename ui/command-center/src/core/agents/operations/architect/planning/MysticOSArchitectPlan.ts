import type {
    MysticOSArchitectCapabilityId
} from "../capabilities/MysticOSArchitectCapabilityId";

export interface MysticOSArchitectPlanStep {

    stepId:string;

    order:number;

    capability:
        MysticOSArchitectCapabilityId;

    objective:string;

    dependsOn:string[];

    risk:
        "LOW"
        | "MEDIUM"
        | "HIGH";

}

export interface MysticOSArchitectPlan {

    planId:string;

    cycleId:string;

    goal:string;

    evidence:string[];

    steps:
        MysticOSArchitectPlanStep[];

    expectedOutcome:string;

    riskLevel:
        "LOW"
        | "MEDIUM"
        | "HIGH";

    governanceRequired:boolean;

    createdAt:number;

}
