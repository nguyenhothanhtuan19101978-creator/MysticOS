/**
 * MCK-VISUAL-IDENTITY-001
 *
 * Thanh Dien Manifestation Contract
 *
 * Responsibility:
 * Defines visual manifestation identity.
 *
 * Governance:
 * - Representation only
 * - No UI logic
 * - No behavior logic
 * - No decision authority
 */


export interface ThanhDienManifestationContract {


    /**
     * Stable identity reference.
     */
    readonly identityId: string;


    /**
     * Manifestation display name.
     */
    readonly manifestationName: string;


    /**
     * Symbolic form representation.
     */
    readonly symbolicForm: string;


    /**
     * Visual atmosphere / aura state.
     */
    readonly auraState: string;


    /**
     * Current expression state.
     */
    readonly expressionState: string;


    /**
     * Visual evidence references.
     */
    readonly visualEvidence:
        readonly string[];


    /**
     * Manifestation creation timestamp.
     */
    readonly createdAt: string;

}
