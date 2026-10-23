/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact
 * Governance Insight Surface State v1.0
 *
 * Purpose:
 * - Represent governance insight observation state
 * - Expose constitutional intelligence to governance layer
 *
 * Boundary:
 * - Read only
 * - Observation only
 * - No execution
 * - No mutation
 */


export type RuntimeHealingImpactGovernanceInsightSurfaceStatus =
    | "AVAILABLE"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactGovernanceInsightSurfaceState {


    module:
        "RUNTIME_HEALING_IMPACT_GOVERNANCE_INSIGHT_SURFACE";


    status:
        RuntimeHealingImpactGovernanceInsightSurfaceStatus;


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