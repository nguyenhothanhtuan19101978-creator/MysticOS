/**
 * MysticOS Runtime Protocol Context
 *
 * MCK-029A.4.2
 *
 * Defines execution context attached
 * to a Runtime Protocol operation.
 *
 * This file MUST NOT contain:
 * - execution logic
 * - domain logic
 * - authorization logic
 * - state transition logic
 */



export interface RuntimeProtocolContext {


    /**
     * Protocol trace identifier
     */
    traceId:
        string;



    /**
     * Runtime operation identifier
     */
    operationId:
        string;



    /**
     * Source environment
     *
     * Example:
     * runtime
     * command-center
     * automation
     */
    environment:
        string;



    /**
     * Context creation timestamp
     */
    createdAt:
        number;



    /**
     * Additional context metadata.
     *
     * Protocol does not interpret values.
     */
    metadata?:
        Record<string, unknown>;

}