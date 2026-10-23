/**
 * MCK-VISUAL-IDENTITY-002
 *
 * Thanh Dien Manifestation Insight
 *
 * Responsibility:
 * Represents intelligence observation
 * about current manifestation state.
 *
 * Governance:
 * - Observation only
 * - No rendering logic
 * - No identity mutation
 * - No decision authority
 */


export interface ThanhDienManifestationInsight {


    /**
     * Stable identity reference.
     */
    readonly identityId: string;


    /**
     * Current manifestation state.
     */
    readonly currentState: string;


    /**
     * Presence intensity level.
     */
    readonly presenceLevel: number;


    /**
     * Symbolic manifestation signal.
     */
    readonly symbolicSignal: string;


    /**
     * Intelligence confidence.
     */
    readonly confidence: number;


    /**
     * Evidence references.
     */
    readonly evidenceReferences:
        readonly string[];


    /**
     * Insight timestamp.
     */
    readonly createdAt: string;

}
