/**
 * MysticOS Runtime Protocol Result
 *
 * MCK-029A.4.4
 *
 * Defines the outcome contract
 * of a Runtime Protocol operation.
 *
 * This file MUST NOT contain:
 * - execution logic
 * - transition logic
 * - domain logic
 * - retry logic
 */



import type {
    RuntimeProtocolState
} from "./RuntimeProtocolState";







export interface RuntimeProtocolResult {


    /**
     * Operation identifier
     */
    operationId:
        string;



    /**
     * Final protocol state
     */
    state:
        RuntimeProtocolState;



    /**
     * Indicates operation outcome
     */
    success:
        boolean;



    /**
     * Result message
     */
    message:
        string;



    /**
     * Completion timestamp
     */
    completedAt:
        number;



    /**
     * Additional result metadata.
     *
     * Protocol does not interpret values.
     */
    metadata?:
        Record<string, unknown>;

}