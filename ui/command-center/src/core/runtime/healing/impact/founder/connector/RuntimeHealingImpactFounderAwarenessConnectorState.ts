/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Founder Awareness Connector State v1.0
 *
 * Purpose:
 * - Represent awareness connection state
 * - Bridge Constitution intelligence to Founder perception surface
 *
 * Boundary:
 * - Read only
 * - Awareness only
 * - No execution
 * - No mutation
 */


export type RuntimeHealingImpactFounderAwarenessConnectorStatus =
    | "CONNECTED"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactFounderAwarenessConnectorState {


    module:
        "RUNTIME_HEALING_IMPACT_FOUNDER_AWARENESS_CONNECTOR";


    status:
        RuntimeHealingImpactFounderAwarenessConnectorStatus;


    reason:
        string;


    evidenceId:
        string | null;


    confidence:
        number;


    readonly:
        true;


    createdAt:
        number;
}