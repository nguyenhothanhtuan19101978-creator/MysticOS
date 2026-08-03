/**
 * MysticOS Runtime Healing
 *
 * Runtime Constitution Decision Guard v1.0
 *
 * Responsibility:
 * - Evaluate constitutional awareness before healing decision
 * - Provide readonly governance signal
 *
 * Boundary:
 * - Observation only
 * - No approval authority
 * - No execution
 * - No mutation
 */


import type {
    RuntimeConstitutionAwarenessState
} from "./RuntimeConstitutionAwarenessState";


import type {
    RuntimeConstitutionDecisionGuardState
} from "./RuntimeConstitutionDecisionGuardState";



export class RuntimeConstitutionDecisionGuard {



    public check(
        awareness:
            RuntimeConstitutionAwarenessState
    ):
        RuntimeConstitutionDecisionGuardState {


        return {


            module:
                "RUNTIME_CONSTITUTION_DECISION_GUARD",


            status:
                this.resolveStatus(
                    awareness
                ),


            reason:
                this.resolveReason(
                    awareness
                ),


            confidence:
                awareness.confidence,


            evidenceId:
                awareness.evidenceId,


            readonly:
                true,


            checkedAt:
                Date.now()
        };
    }





    private resolveStatus(
        awareness:
            RuntimeConstitutionAwarenessState
    ):
        RuntimeConstitutionDecisionGuardState["status"] {


        if (
            awareness.status
            === "UNAVAILABLE"
        ) {

            return "BLOCKED";
        }



        if (
            awareness.status
            === "DEGRADED"
        ) {

            return "REVIEW_REQUIRED";
        }



        return "ALLOWED";
    }





    private resolveReason(
        awareness:
            RuntimeConstitutionAwarenessState
    ): string {


        switch (
            awareness.status
        ) {


            case "UNAVAILABLE":

                return (
                    "Constitution awareness unavailable. "
                    +
                    "Runtime healing requires review."
                );


            case "DEGRADED":

                return (
                    "Constitution state degraded. "
                    +
                    "Governance review recommended."
                );


            default:

                return (
                    "Constitution awareness connected."
                );
        }
    }
}