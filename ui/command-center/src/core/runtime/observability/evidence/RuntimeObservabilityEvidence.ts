/**
 * MysticOS Runtime Observability Evidence
 *
 * MCK-029A.5.6.2
 *
 * Defines evidence generated from
 * RuntimeObservabilityEvent.
 *
 * This file MUST NOT contain:
 * - execution logic
 * - state transition logic
 * - healing logic
 * - governance logic
 * - mutation logic
 */



import type {
    RuntimeObservabilityEventType,
    RuntimeObservabilityStatus
} from "../../../events/RuntimeObservabilityEvent";







export interface RuntimeObservabilityEvidence {


    /**
     * Unique evidence identifier
     */
    id:
        string;



    /**
     * Related observability event identifier
     */
    eventId:
        string;



    /**
     * Evidence creation timestamp
     */
    timestamp:
        number;



    /**
     * Evidence source
     */
    source:
        string;



    /**
     * Observability event type
     */
    type:
        RuntimeObservabilityEventType;



    /**
     * Observability status snapshot
     */
    status:
        RuntimeObservabilityStatus;



    /**
     * Distributed trace correlation
     */
    traceId?:
        string;



    /**
     * Additional evidence payload
     */
    payload?:
        Record<string, unknown>;

}