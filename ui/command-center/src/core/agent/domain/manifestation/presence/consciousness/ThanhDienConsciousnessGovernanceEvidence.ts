/**
 * MCK-CONSCIOUSNESS-127.17
 *
 * ThanhDien Consciousness Governance Evidence
 *
 * Responsibility:
 * Represents governance evidence
 * generated from consciousness insight.
 *
 * Governance:
 *
 * - Evidence only
 * - No decision authority
 * - No identity mutation
 */

export interface ThanhDienConsciousnessGovernanceEvidence {

    /**
     * Identity reference.
     */
    readonly identityId: string;


    /**
     * Evidence category.
     */
    readonly evidenceType: string;


    /**
     * Confidence level.
     */
    readonly confidence: number;


    /**
     * Governance observation state.
     */
    readonly governanceState: string;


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