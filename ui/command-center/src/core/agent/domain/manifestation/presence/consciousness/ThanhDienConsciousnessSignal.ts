/**
 * MCK-CONSCIOUSNESS-127.15
 *
 * ThanhDien Consciousness Signal
 *
 * Responsibility:
 * Represents observation signal
 * emitted from living avatar surface.
 *
 * Governance:
 *
 * - Observation only
 * - No identity mutation
 * - No decision authority
 */

export interface ThanhDienConsciousnessSignal {

    /**
     * Identity reference.
     */
    readonly identityId: string;


    /**
     * Current observed presence.
     */
    readonly presenceMode: string;


    /**
     * Avatar activity level.
     */
    readonly activityLevel: number;


    /**
     * Surface context.
     */
    readonly contextSignals:
        readonly string[];


    /**
     * Evidence source.
     */
    readonly evidenceReferences:
        readonly string[];


    /**
     * Observation timestamp.
     */
    readonly createdAt: string;

}