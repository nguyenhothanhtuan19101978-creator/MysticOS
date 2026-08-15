import type {
    MysticOSArchitectPlan
} from "../planning/MysticOSArchitectPlan";

import type {
    MysticOSArchitectExecutionReceipt
} from "./MysticOSArchitectExecutionGateResult";

import type {
    MysticOSArchitectExecutionGateResult
} from "./MysticOSArchitectExecutionGateResult";

export class MysticOSArchitectExecutionRuntime {

    execute(
        plan:
            MysticOSArchitectPlan,

        gate:
            MysticOSArchitectExecutionGateResult
    ):MysticOSArchitectExecutionReceipt {

        const started =
            Date.now();

        if (
            !gate.authorized ||
            gate.decision !==
            "EXECUTE"
        ){

            return {

                receiptId:
                    "receipt-" +
                    Date.now(),

                planId:
                    plan.planId,

                executedSteps:[],

                executionStartedAt:
                    started,

                executionCompletedAt:
                    Date.now(),

                successful:false

            };

        }

        const executedSteps =
            [...gate.executableSteps];

        return {

            receiptId:
                "receipt-" +
                Date.now(),

            planId:
                plan.planId,

            executedSteps,

            executionStartedAt:
                started,

            executionCompletedAt:
                Date.now(),

            successful:true

        };

    }

}
