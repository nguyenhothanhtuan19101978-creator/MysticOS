/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact
 * Future Adaptation Awareness State v1.0
 *
 * Purpose:
 * - Represent long horizon runtime adaptation awareness
 * - Preserve future intelligence direction observation
 *
 * Boundary:
 * - Read only
 * - Awareness observation only
 * - No execution
 * - No mutation
 */


export type RuntimeHealingImpactFutureAdaptationAwarenessStatus =
    | "FORMING"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactFutureAdaptationAwarenessState {


    module:
        "RUNTIME_HEALING_IMPACT_FUTURE_ADAPTATION_AWARENESS";


    status:
        RuntimeHealingImpactFutureAdaptationAwarenessStatus;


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