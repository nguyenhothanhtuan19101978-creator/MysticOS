/**
 * MCK-CONSCIOUSNESS-127.33
 *
 * THÁNH ĐIỆN Aura Visual Intelligence State
 *
 * Responsibility:
 *
 * - Represents visual projection of consciousness aura
 *
 * Governance:
 *
 * - Projection only
 * - No identity mutation
 * - No runtime decision
 */


export type ThanhDienAuraVisualIntensity =
    | "DORMANT"
    | "LOW"
    | "MEDIUM"
    | "HIGH"
    | "TRANSCENDENT";



export interface ThanhDienAuraVisualState {


    /**
     * Aura identity reference.
     */
    readonly identityId:string;



    /**
     * Presence visual mode.
     */
    readonly visualMode:string;



    /**
     * Calculated aura intensity.
     */
    readonly intensity:
        ThanhDienAuraVisualIntensity;



    /**
     * Evolution projection.
     */
    readonly evolutionStage:string;



    /**
     * Active visualization.
     */
    readonly active:boolean;



    /**
     * Observation timestamp.
     */
    readonly createdAt:string;

}