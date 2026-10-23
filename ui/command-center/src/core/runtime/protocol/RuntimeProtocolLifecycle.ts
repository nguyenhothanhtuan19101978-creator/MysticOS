/**
 * MysticOS Runtime Protocol Lifecycle
 *
 * MCK-029A.4.3
 *
 * Defines the lifecycle record of
 * a Runtime Protocol operation.
 *
 * This file MUST NOT contain:
 * - state transition logic
 * - execution logic
 * - domain logic
 * - authorization logic
 */



import type {
    RuntimeProtocolState
} from "./RuntimeProtocolState";



import type {
    RuntimeProtocolRequest
} from "./RuntimeProtocolRequest";



import type {
    RuntimeProtocolContext
} from "./RuntimeProtocolContext";







export interface RuntimeProtocolLifecycle {


    /**
     * Protocol request
     */
    request:
        RuntimeProtocolRequest;



    /**
     * Runtime context
     */
    context:
        RuntimeProtocolContext;



    /**
     * Current protocol state
     *
     * State changes are controlled
     * by RuntimeProtocolMachine.
     */
    state:
        RuntimeProtocolState;



    /**
     * Lifecycle creation timestamp
     */
    createdAt:
        number;



    /**
     * Last lifecycle update timestamp
     */
    updatedAt:
        number;


}