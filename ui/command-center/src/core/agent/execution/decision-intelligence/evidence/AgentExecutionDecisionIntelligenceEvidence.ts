/**
 * Agent Execution Decision Intelligence Evidence
 *
 * MCK-030
 *
 * Immutable evidence record produced by
 * Agent Decision Intelligence observation.
 *
 * MUST NOT contain:
 * - execution logic
 * - mutation logic
 * - governance decision logic
 * - runtime control flow
 */


export interface AgentExecutionDecisionIntelligenceEvidence {

    /**
     * Unique evidence identifier
     */
    readonly id: string;


    /**
     * Evidence creation timestamp
     */
    readonly timestamp: string;


    /**
     * Decision intelligence source
     */
    readonly source: string;


    /**
     * Decision confidence score
     */
    readonly confidence: number;


    /**
     * Observation payload
     */
    readonly observation: string;


    /**
     * Optional metadata
     */
    readonly metadata?: Readonly<Record<string, unknown>>;
}