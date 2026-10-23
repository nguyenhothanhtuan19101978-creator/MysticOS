/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Awareness Snapshot State v1.0
 *
 * Purpose:
 * - Represent captured awareness observation
 * - Preserve runtime healing impact context
 *
 * Boundary:
 * - Read only
 * - Memory observation only
 * - No execution
 * - No mutation
 */


export type RuntimeHealingImpactAwarenessSnapshotStatus =
    | "CAPTURED"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactAwarenessSnapshotState {


    module:
        "RUNTIME_HEALING_IMPACT_AWARENESS_SNAPSHOT";


    status:
        RuntimeHealingImpactAwarenessSnapshotStatus;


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