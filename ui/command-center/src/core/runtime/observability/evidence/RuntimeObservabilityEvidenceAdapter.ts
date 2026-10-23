/**
 * MysticOS Runtime Observability Evidence Adapter
 *
 * MCK-029A.5.7
 *
 * Converts RuntimeObservabilityEvent
 * into RuntimeObservabilityEvidence.
 *
 * This file MUST NOT contain:
 * - execution logic
 * - healing logic
 * - governance logic
 * - decision logic
 * - mutation logic
 */


import type {
    RuntimeObservabilityEvent
} from "../../../events/RuntimeObservabilityEvent";


import type {
    RuntimeObservabilityEvidence
} from "./RuntimeObservabilityEvidence";







export function toRuntimeObservabilityEvidence(

    event: RuntimeObservabilityEvent

): RuntimeObservabilityEvidence {


    return {

        id:
            `evidence-${event.id}`,


        eventId:
            event.id,


        timestamp:
            Date.now(),


        source:
            event.source,


        type:
            event.type,


        status:
            event.status,


        traceId:
            event.traceId,


        payload:
            normalizePayload(
                event.payload
            )

    };

}








function normalizePayload(

    payload: unknown

):
    Record<string, unknown> | undefined {


    if(
        typeof payload === "object"
        &&
        payload !== null
        &&
        !Array.isArray(payload)
    ){

        return payload as Record<string, unknown>;

    }


    return undefined;

}