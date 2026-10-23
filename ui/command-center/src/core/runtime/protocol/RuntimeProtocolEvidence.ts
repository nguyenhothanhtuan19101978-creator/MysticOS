/**
 * MysticOS Runtime Protocol Evidence
 *
 * MCK-029A.5.2
 *
 * Defines evidence generated from
 * Runtime Protocol operations.
 *
 * This file MUST NOT contain:
 * - execution logic
 * - state transition logic
 * - domain logic
 * - mutation logic
 */



import type {
    RuntimeProtocolState
} from "./RuntimeProtocolState";







export interface RuntimeProtocolEvidence {


    /**
     * Unique evidence identifier
     */
    id:
        string;



    /**
     * Related operation identifier
     */
    operationId:
        string;



    /**
     * Current protocol state captured
     */
    state:
        RuntimeProtocolState;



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
     * Additional evidence payload
     *
     * Protocol does not interpret values.
     */
    payload?:
        Record<string, unknown>;

}