/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Evidence Publisher v1.0
 *
 * Responsibility:
 * - Convert lifecycle observation into evidence state
 * - Publish readonly intelligence evidence
 *
 * Boundary:
 * - Evidence publishing only
 * - No execution
 * - No authorization
 * - No mutation
 */


import type {
    RuntimeHealingImpactLifecycleObserverState
} from "../../lifecycle/observer/RuntimeHealingImpactLifecycleObserverState";


import type {
    RuntimeHealingImpactEvidencePublisherState
} from "./RuntimeHealingImpactEvidencePublisherState";



export class RuntimeHealingImpactEvidencePublisher {



    public publish(
        observer:
            RuntimeHealingImpactLifecycleObserverState
    ):
        RuntimeHealingImpactEvidencePublisherState {


        return {


            module:
                "RUNTIME_HEALING_IMPACT_EVIDENCE_PUBLISHER",


            status:
                this.mapStatus(
                    observer.status
                ),


            reason:
                this.mapReason(
                    observer.status
                ),


            evidenceId:
                observer.evidenceId,


            confidence:
                observer.confidence,


            readonly:
                true,


            createdAt:
                Date.now()
        };
    }





    private mapStatus(
        status:
            RuntimeHealingImpactLifecycleObserverState["status"]
    ):
        RuntimeHealingImpactEvidencePublisherState["status"] {


        switch(status) {


            case "OBSERVED":

                return "PUBLISHED";


            case "WAITING_REVIEW":

                return "WAITING_REVIEW";


            case "BLOCKED":

                return "BLOCKED";
        }
    }





    private mapReason(
        status:
            RuntimeHealingImpactLifecycleObserverState["status"]
    ):
        string {


        switch(status) {


            case "OBSERVED":

                return (
                    "Impact lifecycle evidence published."
                );


            case "WAITING_REVIEW":

                return (
                    "Impact lifecycle evidence waiting for governance review."
                );


            case "BLOCKED":

                return (
                    "Impact lifecycle evidence publishing blocked."
                );
        }
    }
}