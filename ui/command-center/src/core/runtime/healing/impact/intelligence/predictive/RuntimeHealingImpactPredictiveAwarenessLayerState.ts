/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Predictive Awareness Layer State v1.0
 *
 * Purpose:
 * - Represent predictive awareness state
 * - Transform recalled intelligence into future observation context
 *
 * Boundary:
 * - Read only
 * - Prediction observation only
 * - No execution
 * - No mutation
 */


export type RuntimeHealingImpactPredictiveAwarenessLayerStatus =
    | "PREDICTED"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactPredictiveAwarenessLayerState {


    module:
        "RUNTIME_HEALING_IMPACT_PREDICTIVE_AWARENESS_LAYER";


    status:
        RuntimeHealingImpactPredictiveAwarenessLayerStatus;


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