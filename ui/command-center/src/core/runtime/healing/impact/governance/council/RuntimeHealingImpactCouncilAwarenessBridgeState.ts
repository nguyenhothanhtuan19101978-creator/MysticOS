/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact
 * Council Awareness Bridge State v1.0
 *
 * Purpose:
 * - Represent governance insight relay state
 * - Connect governance observation with council awareness
 *
 * Boundary:
 * - Read only
 * - Awareness relay only
 * - No decision
 * - No execution
 */


export type RuntimeHealingImpactCouncilAwarenessBridgeStatus =
    | "RELAYED"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactCouncilAwarenessBridgeState {


    module:
        "RUNTIME_HEALING_IMPACT_COUNCIL_AWARENESS_BRIDGE";


    status:
        RuntimeHealingImpactCouncilAwarenessBridgeStatus;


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