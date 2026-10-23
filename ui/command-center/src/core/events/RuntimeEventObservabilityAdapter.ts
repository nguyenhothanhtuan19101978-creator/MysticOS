/**
 * Runtime Event Observability Adapter
 *
 * Converts internal RuntimeEvent
 * into RuntimeObservabilityEvent.
 *
 * MUST NOT contain:
 * - execution logic
 * - state transition logic
 * - healing logic
 * - governance logic
 */


import type {
    RuntimeEvent
} from "./RuntimeEvent";


import type {
    RuntimeObservabilityEvent
} from "./RuntimeObservabilityEvent";





export function toRuntimeObservabilityEvent(

    event: RuntimeEvent

): RuntimeObservabilityEvent {


    return {

        id: event.id,


        timestamp:
            new Date(
                event.timestamp
            ).toISOString(),


        type:
            normalizeEventType(
                event.type
            ),


        source:
            event.source,


        status:
            "unknown",


        payload:
            event.payload,


        metadata: {

            message:
                event.message

        }

    };


}







function normalizeEventType(

    type: string

): RuntimeObservabilityEvent["type"] {


    switch(type){


        case "trace":
        case "metric":
        case "health":
        case "audit":

            return type;


        default:

            return "trace";

    }

}