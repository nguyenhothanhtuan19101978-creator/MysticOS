/**
 * MysticOS Runtime Constitution Awareness
 *
 * Runtime Constitution Awareness State v1.0
 *
 * Purpose:
 * - Represent runtime awareness of Constitution state
 * - Provide readonly bridge contract
 *
 * Boundary:
 * - Observation only
 * - No authority
 * - No mutation
 * - No execution
 */



export type RuntimeConstitutionAwarenessStatus =
    | "CONNECTED"
    | "DEGRADED"
    | "UNAVAILABLE";



export interface RuntimeConstitutionAwarenessState {


    module:
        "RUNTIME_CONSTITUTION_AWARENESS_BRIDGE";


    status:
        RuntimeConstitutionAwarenessStatus;


    constitutionStatus:
        string;


    confidence:
        number;


    evidenceId:
        string | null;


    readonly:
        true;


    updatedAt:
        number;
}