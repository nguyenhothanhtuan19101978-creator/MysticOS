import type {
    MysticOSArchitectExecutionReceipt
} from "./MysticOSArchitectExecutionReceipt";

export type MysticOSArchitectClosureState =
    | "AWAITING_REALITY"
    | "VERIFIED"
    | "ROLLBACK_REQUIRED"
    | "BLOCKED";

export interface MysticOSArchitectImprovementClosure {

    closureId:string;

    executionId:string;

    pairId:string;

    capabilityId:string;

    state:MysticOSArchitectClosureState;

    verificationId:string | null;

    learningSignal:
        "PENDING"
        | "POSITIVE"
        | "NEGATIVE"
        | "INSUFFICIENT";

    reason:string;

    createdAt:number;

    sealed:boolean;

}

export class MysticOSArchitectImprovementClosureEngine {

    create(
        execution: MysticOSArchitectExecutionReceipt
    ):MysticOSArchitectImprovementClosure {

        if (
            !execution.sealed
        ){

            throw new Error(
                "Unsealed execution cannot enter feedback closure."
            );

        }

        if (
            execution.status ===
            "BLOCKED"
        ){

            return {

                closureId:
                    execution.executionId +
                    "-closure",

                executionId:
                    execution.executionId,

                pairId:
                    execution.pairId,

                capabilityId:
                    execution.capabilityId,

                state:
                    "BLOCKED",

                verificationId:
                    null,

                learningSignal:
                    "INSUFFICIENT",

                reason:
                    "Execution was blocked before capability mutation.",

                createdAt:
                    Date.now(),

                sealed:true

            };

        }

        return {

            closureId:
                execution.executionId +
                "-closure",

            executionId:
                execution.executionId,

            pairId:
                execution.pairId,

            capabilityId:
                execution.capabilityId,

            state:
                "AWAITING_REALITY",

            verificationId:
                null,

            learningSignal:
                "PENDING",

            reason:
                "Execution completed and awaits Reality verification.",

            createdAt:
                Date.now(),

            sealed:true

        };

    }

    applyVerification(
        closure:MysticOSArchitectImprovementClosure,
        verification:
            "PASS"
            | "FAIL"
            | "INCONCLUSIVE",
        verificationId:string
    ):MysticOSArchitectImprovementClosure {

        if (
            !closure.sealed
        ){

            throw new Error(
                "Unsealed closure cannot receive verification."
            );

        }

        if (
            verification ===
            "PASS"
        ){

            return {

                ...closure,

                state:
                    "VERIFIED",

                verificationId,

                learningSignal:
                    "POSITIVE",

                reason:
                    "Reality verification confirmed the improvement."

            };

        }

        if (
            verification ===
            "FAIL"
        ){

            return {

                ...closure,

                state:
                    "ROLLBACK_REQUIRED",

                verificationId,

                learningSignal:
                    "NEGATIVE",

                reason:
                    "Reality verification detected regression."

            };

        }

        return {

            ...closure,

            state:
                "AWAITING_REALITY",

            verificationId,

            learningSignal:
                "INSUFFICIENT",

            reason:
                "Reality evidence remains inconclusive."

        };

    }

}
