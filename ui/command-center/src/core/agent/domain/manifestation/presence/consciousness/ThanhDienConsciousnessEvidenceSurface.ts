/**
 * MCK-CONSCIOUSNESS-127.18
 *
 * ThanhDien Consciousness Evidence Surface
 *
 * Responsibility:
 * Read-only presentation contract.
 *
 * Governance:
 *
 * - Observation only
 * - No mutation
 * - No execution authority
 */

export interface ThanhDienConsciousnessEvidenceSurface {

    /**
     * Identity reference.
     */
    readonly identityId: string;


    /**
     * Evidence status.
     */
    readonly status: string;


    /**
     * Confidence indicator.
     */
    readonly confidence: number;


    /**
     * Human readable observation.
     */
    readonly observation: string;


    /**
     * Evidence trace.
     */
    readonly evidenceReferences:
        readonly string[];


    /**
     * Timestamp.
     */
    readonly createdAt: string;

}