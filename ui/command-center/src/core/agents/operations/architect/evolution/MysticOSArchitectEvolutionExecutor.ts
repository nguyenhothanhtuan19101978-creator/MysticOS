import type {
    MysticOSArchitectEvolutionPlan
} from "./MysticOSArchitectEvolutionPlanner";

export interface MysticOSArchitectEvolutionExecution {

    executionId:string;

    planId:string;

    architectId:string;

    pairId:string;

    stage:
        "BLOCKED"
        | "CANARY"
        | "CONTROLLED"
        | "ACTIVE";

    status:
        "APPLIED"
        | "BLOCKED";

    rollbackAvailable:boolean;

    createdAt:number;

    sealed:boolean;

}

export class MysticOSArchitectEvolutionExecutor {

    execute(
        plan:MysticOSArchitectEvolutionPlan
    ):MysticOSArchitectEvolutionExecution {

        if (
            !plan.sealed
        ){

            throw new Error(
                "Only sealed evolution plans may execute."
            );

        }

        if (
            plan.decision !==
            "ALLOW"
        ){

            return {

                executionId:
                    plan.planId +
                    "-execution-" +
                    Date.now(),

                planId:
                    plan.planId,

                architectId:
                    plan.architectId,

                pairId:
                    plan.pairId,

                stage:
                    "BLOCKED",

                status:
                    "BLOCKED",

                rollbackAvailable:
                    true,

                createdAt:
                    Date.now(),

                sealed:true

            };

        }

        return {

            executionId:
                plan.planId +
                "-execution-" +
                Date.now(),

            planId:
                plan.planId,

            architectId:
                plan.architectId,

            pairId:
                plan.pairId,

            stage:
                "CANARY",

            status:
                "APPLIED",

            rollbackAvailable:
                true,

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
