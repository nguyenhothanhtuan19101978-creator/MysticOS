/**
 * MysticOS Runtime Observability
 *
 * Runtime Observability Evidence Pipeline v1.0
 *
 * MCK-029A.5.8
 *
 * Responsibility:
 * - Compose observability evidence conversion
 * - Produce readonly evidence state
 *
 * Boundary:
 * - Evidence composition only
 * - No execution
 * - No authorization
 * - No mutation
 */


import type {
    RuntimeObservabilityEvent
} from "../../../events/RuntimeObservabilityEvent";


import type {
    RuntimeObservabilityEvidence
} from "./RuntimeObservabilityEvidence";


import {
    toRuntimeObservabilityEvidence
} from "./RuntimeObservabilityEvidenceAdapter";







export class RuntimeObservabilityEvidencePipeline {



    public publish(

        event:
            RuntimeObservabilityEvent

    ):
        RuntimeObservabilityEvidence {


        return toRuntimeObservabilityEvidence(
            event
        );

    }

}