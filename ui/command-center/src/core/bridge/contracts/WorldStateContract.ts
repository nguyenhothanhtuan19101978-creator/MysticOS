/**
 * MCK-BRIDGE-002.2.1
 * World State Contract Foundation
 *
 * Three Worlds shared state contract
 */


export type WorldIdentity =
    | "LIVING_WORLD"
    | "CONSTITUTION_WORLD"
    | "MACHINE_WORLD";


export type WorldHealthStatus =
    | "HEALTHY"
    | "WARNING"
    | "CRITICAL";


export interface WorldStateContract {


    /**
     * Source world identity
     */
    world:
        WorldIdentity;



    /**
     * State version
     */
    version:
        string;



    /**
     * Current health state
     */
    health:
        WorldHealthStatus;



    /**
     * State timestamp
     */
    timestamp:
        string;



    /**
     * Human / governance / runtime state payload
     */
    state:
        Record<string, unknown>;



    /**
     * Evidence reference
     */
    evidenceId?:
        string;



    /**
     * Governance tracking
     */
    governanceStatus?:
        string;

}