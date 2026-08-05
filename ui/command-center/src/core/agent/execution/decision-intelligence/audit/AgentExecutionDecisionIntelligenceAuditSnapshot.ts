/**
 * MysticOS Agent Execution Decision Intelligence
 * Audit Snapshot
 *
 * MCK-030.4
 *
 * Read-only observation record.
 *
 * MUST NOT contain:
 * - execution logic
 * - decision authority
 * - governance mutation
 * - persistence logic
 */


export interface AgentExecutionDecisionIntelligenceAuditSnapshot {


    /**
     * Unique audit identifier
     */
    readonly id: string;



    /**
     * Snapshot timestamp
     */
    readonly timestamp: string;



    /**
     * Intelligence source
     */
    readonly source: string;



    /**
     * Evidence validation state
     */
    readonly evidenceValid: boolean;



    /**
     * Governance adapter version
     */
    readonly governanceVersion: string;



    /**
     * Observation note
     */
    readonly observation: string;

}