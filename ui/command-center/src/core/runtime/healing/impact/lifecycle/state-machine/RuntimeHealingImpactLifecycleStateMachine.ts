/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Lifecycle State Machine v1.0
 *
 * Responsibility:
 * - Translate lifecycle engine state
 * - Manage lifecycle transition state
 *
 * Boundary:
 * - State transition only
 * - No impact execution
 * - No permission escalation
 * - No mutation
 */


import type {
    RuntimeHealingImpactLifecycleEngineState
} from "../engine/RuntimeHealingImpactLifecycleEngineState";


import type {
    RuntimeHealingImpactLifecycleStateMachineState
} from "./RuntimeHealingImpactLifecycleStateMachineState";



export class RuntimeHealingImpactLifecycleStateMachine {



    public transition(
        engine:
            RuntimeHealingImpactLifecycleEngineState
    ):
        RuntimeHealingImpactLifecycleStateMachineState {


        return {


            module:
                "RUNTIME_HEALING_IMPACT_LIFECYCLE_STATE_MACHINE",


            status:
                this.mapStatus(
                    engine.status
                ),


            reason:
                this.mapReason(
                    engine.status
                ),


            evidenceId:
                engine.evidenceId,


            confidence:
                engine.confidence,


            readonly:
                true,


            createdAt:
                Date.now()
        };
    }





    private mapStatus(
        status:
            RuntimeHealingImpactLifecycleEngineState["status"]
    ):
        RuntimeHealingImpactLifecycleStateMachineState["status"] {


        switch(status) {


            case "READY":

                return "READY";


            case "WAITING_REVIEW":

                return "WAITING_REVIEW";


            case "BLOCKED":

                return "BLOCKED";
        }
    }





    private mapReason(
        status:
            RuntimeHealingImpactLifecycleEngineState["status"]
    ):
        string {


        switch(status) {


            case "READY":

                return (
                    "Impact lifecycle state machine ready."
                );


            case "WAITING_REVIEW":

                return (
                    "Impact lifecycle state machine waiting for governance approval."
                );


            case "BLOCKED":

                return (
                    "Impact lifecycle state machine blocked."
                );
        }
    }
}