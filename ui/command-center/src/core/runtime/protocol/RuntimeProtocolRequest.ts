/**
 * MysticOS Runtime Protocol Request
 *
 * MCK-029A.4.1
 *
 * Defines the immutable request contract
 * entering Runtime Protocol.
 *
 * This file MUST NOT contain:
 * - execution logic
 * - validation logic
 * - domain logic
 * - coordinator logic
 */



export interface RuntimeProtocolRequest {


    /**
     * Unique protocol operation identifier
     */
    id:
        string;



    /**
     * Operation intent name
     *
     * Example:
     * RUNTIME_HEALING
     * GOVERNANCE_CHECK
     */
    operation:
        string;



    /**
     * Source that initiated request
     *
     * Example:
     * Founder
     * Runtime
     * AI
     */
    source:
        string;



    /**
     * Request creation timestamp
     */
    createdAt:
        number;



    /**
     * Optional operation metadata
     *
     * Protocol does not interpret this data.
     */
    metadata?:
        Record<string, unknown>;

}