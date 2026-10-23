/**
 * MCK-CONSCIOUSNESS-127.16
 *
 * ThanhDien Consciousness Insight Memory
 *
 * Responsibility:
 * Represents persisted observation evidence.
 *
 * Governance:
 *
 * - Evidence storage only
 * - No identity mutation
 * - No decision authority
 */

export interface ThanhDienConsciousnessInsightMemory {

    /**
     * Identity reference.
     */
    readonly identityId: string;


    /**
     * Awareness observation.
     */
    readonly awarenessLevel: number;


    /**
     * Resonance observation.
     */
    readonly resonanceState: string;


    /**
     * Memory classification.
     */
    readonly memoryType: string;


    /**
     * Evidence references.
     */
    readonly evidenceReferences:
        readonly string[];


    /**
     * Creation timestamp.
     */
    readonly createdAt: string;

}