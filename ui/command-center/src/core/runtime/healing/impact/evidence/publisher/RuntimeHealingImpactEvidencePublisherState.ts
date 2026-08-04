/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Evidence Publisher State v1.0
 *
 * Purpose:
 * - Represent published evidence state
 * - Expose lifecycle evidence to intelligence layer
 *
 * Boundary:
 * - Read only
 * - Evidence only
 * - No execution
 * - No mutation
 */


export type RuntimeHealingImpactEvidencePublisherStatus =
    | "PUBLISHED"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactEvidencePublisherState {


    module:
        "RUNTIME_HEALING_IMPACT_EVIDENCE_PUBLISHER";


    status:
        RuntimeHealingImpactEvidencePublisherStatus;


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