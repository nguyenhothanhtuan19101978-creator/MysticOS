/**
 * MCK-VISUAL-IDENTITY-003
 *
 * Thanh Dien Presence State
 *
 * Responsibility:
 * Defines current presence condition.
 *
 * Governance:
 *
 * - State observation only
 * - No identity mutation
 * - No rendering logic
 *
 * Extended:
 *
 * MCK-CONSCIOUSNESS-127.1
 * ThanhDien Presence Surface Binding Contract
 */

export type ThanhDienPresenceMode =
    | "DORMANT"
    | "AWAKENING"
    | "ACTIVE"
    | "GUIDING"
    | "TRANSCENDENT";


export type ThanhDienEvolutionStage =
    | "INITIAL"
    | "EMERGING"
    | "STABLE"
    | "ADVANCED"
    | "ASCENDED";


export interface ThanhDienPresenceState {


    /**
     * Stable identity reference.
     */
    readonly identityId: string;


    /**
     * Current presence mode.
     */
    readonly presenceMode:
        ThanhDienPresenceMode;


    /**
     * Presence intensity.
     *
     * Range:
     * 0.0 - 1.0
     */
    readonly intensity: number;


    /**
     * Evolution stage.
     */
    readonly evolutionStage:
        ThanhDienEvolutionStage;


    /**
     * Context signals.
     */
    readonly contextSignals:
        readonly string[];


    /**
     * Evidence references.
     */
    readonly evidenceReferences:
        readonly string[];


    /**
     * Surface binding availability.
     *
     * Observation only.
     */
    readonly surfaceBindable: boolean;


    /**
     * State timestamp.
     */
    readonly createdAt: string;
}