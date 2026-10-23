/**
 * MCK-CONSCIOUSNESS-127.35
 *
 * ThanhDien Living Presence Interaction State
 *
 * Responsibility:
 * Represents interaction observation
 * between user presence and THÁNH ĐIỆN avatar.
 *
 * Governance:
 *
 * - Observation only
 * - No identity mutation
 * - No autonomous action
 * - No decision making
 */


export type ThanhDienInteractionMode =
    | "IDLE"
    | "OBSERVING"
    | "RESPONDING"
    | "RESONATING";


export interface ThanhDienLivingPresenceInteractionState {


    /**
     * Stable identity reference.
     */
    readonly identityId:string;



    /**
     * Interaction mode.
     */
    readonly interactionMode:
        ThanhDienInteractionMode;



    /**
     * Interaction intensity.
     */
    readonly intensity:number;



    /**
     * User signal references.
     */
    readonly userSignals:
        readonly string[];



    /**
     * Presence feedback signals.
     */
    readonly feedbackSignals:
        readonly string[];



    /**
     * Evidence references.
     */
    readonly evidenceReferences:
        readonly string[];



    /**
     * Timestamp.
     */
    readonly createdAt:string;

}