/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Lifecycle Engine v1.0
 */

import type {
    RuntimeHealingImpactLifecycleControllerState
} from "../controller/RuntimeHealingImpactLifecycleControllerState";

import type {
    RuntimeHealingImpactLifecycleEngineState
} from "./RuntimeHealingImpactLifecycleEngineState";


export class RuntimeHealingImpactLifecycleEngine {


    public evaluate(
        controller:
            RuntimeHealingImpactLifecycleControllerState
    ):
        RuntimeHealingImpactLifecycleEngineState {


        return {

            module:
                "RUNTIME_HEALING_IMPACT_LIFECYCLE_ENGINE",


            status:
                this.mapStatus(
                    controller.status
                ),


            reason:
                this.mapReason(
                    controller.status
                ),


            evidenceId:
                controller.evidenceId,


            confidence:
                controller.confidence,


            readonly:
                true,


            createdAt:
                Date.now()
        };
    }



    private mapStatus(
        status:
            RuntimeHealingImpactLifecycleControllerState["status"]
    ):
        RuntimeHealingImpactLifecycleEngineState["status"] {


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
            RuntimeHealingImpactLifecycleControllerState["status"]
    ):
        string {


        switch(status) {

            case "READY":
                return (
                    "Impact lifecycle engine ready."
                );


            case "WAITING_REVIEW":
                return (
                    "Impact lifecycle engine waiting for governance approval."
                );


            case "BLOCKED":
                return (
                    "Impact lifecycle engine blocked."
                );
        }
    }
}