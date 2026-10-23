/**
 * MCK-CONSCIOUSNESS-127.19
 *
 * ThanhDien Consciousness Continuity State
 *
 * Responsibility:
 * Represents continuity observation
 * across consciousness runtime.
 *
 * Governance:
 *
 * - Observation only
 * - No identity mutation
 * - No autonomous decision
 */

export interface ThanhDienConsciousnessContinuityState {

    /**
     * Stable identity reference.
     */
    readonly identityId: string;


    /**
     * Current consciousness cycle.
     */
    readonly consciousnessCycleId: string;


    /**
     * Continuity status.
     */
    readonly continuityStatus: string;


    /**
     * Previous consciousness references.
     */
    readonly previousStates:
        readonly string[];


    /**
     * Current insight references.
     */
    readonly insightReferences:
        readonly string[];


    /**
     * Evidence chain.
     */
    readonly evidenceReferences:
        readonly string[];


    /**
     * Observation timestamp.
     */
    readonly createdAt: string;
}