/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Effect Boundary State v1.0
 *
 * Purpose:
 * - Represent final effect safety boundary
 * - Separate permission from real system impact
 *
 * Boundary:
 * - Read only
 * - No effect execution
 * - No governance authority
 * - No mutation
 */


export type RuntimeHealingEffectBoundaryStatus =
    | "PERMITTED"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingEffectBoundaryState {


    module:
        "RUNTIME_HEALING_EFFECT_BOUNDARY";


    status:
        RuntimeHealingEffectBoundaryStatus;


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