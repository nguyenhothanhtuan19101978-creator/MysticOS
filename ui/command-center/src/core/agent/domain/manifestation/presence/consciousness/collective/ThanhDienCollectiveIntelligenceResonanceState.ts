/**
 * MCK-CONSCIOUSNESS-127.21
 *
 * ThanhDien Collective Intelligence Resonance State
 *
 * Responsibility:
 * Represents collective intelligence
 * resonance observation.
 *
 * Governance:
 *
 * - Observation only
 * - No collective decision
 * - No identity mutation
 * - No intelligence ownership
 */

export interface ThanhDienCollectiveIntelligenceResonanceState {


    /**
     * Identity reference.
     */
    readonly identityId:string;


    /**
     * Civilization intelligence domain.
     */
    readonly intelligenceDomain:string;


    /**
     * Collective resonance level.
     */
    readonly resonanceLevel:number;


    /**
     * Connected intelligence nodes.
     */
    readonly intelligenceNodes:
        readonly string[];


    /**
     * Civilization memory references.
     */
    readonly memoryReferences:
        readonly string[];


    /**
     * Evidence chain.
     */
    readonly evidenceReferences:
        readonly string[];


    /**
     * Observation timestamp.
     */
    readonly createdAt:string;

}