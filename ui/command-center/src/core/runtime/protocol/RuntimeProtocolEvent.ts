/**
 * MysticOS Runtime Protocol Event
 *
 * MCK-029A.4.5
 *
 * Defines immutable events generated
 * during Runtime Protocol lifecycle.
 *
 * This file MUST NOT contain:
 * - state transition logic
 * - execution logic
 * - domain logic
 * - event dispatch logic
 */



import type {
    RuntimeProtocolState
} from "./RuntimeProtocolState";







export interface RuntimeProtocolEvent {


    /**
     * Unique event identifier
     */
    id:
        string;



    /**
     * Related operation identifier
     */
    operationId:
        string;



    /**
     * Previous protocol state
     */
    from:
        RuntimeProtocolState;



    /**
     * New protocol state
     */
    to:
        RuntimeProtocolState;



    /**
     * Event creation timestamp
     */
    timestamp:
        number;



    /**
     * Optional event metadata
     */
    metadata?:
        Record<string, unknown>;

}