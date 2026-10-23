/**
 * MysticOS Agent Execution Decision Intelligence
 * Audit Integration Contract
 *
 * MCK-030.6
 *
 * Defines read-only observation boundary
 * between Decision Intelligence Audit
 * and external observation surfaces.
 *
 * MUST NOT contain:
 * - execution logic
 * - decision authority
 * - governance mutation
 * - runtime invocation
 */


import type {
    AgentExecutionDecisionIntelligenceAuditSnapshot
} from "../AgentExecutionDecisionIntelligenceAuditSnapshot";



export interface AgentExecutionDecisionIntelligenceAuditIntegrationContract {


    /**
     * Audit snapshot exposed
     * for observation
     */
    readonly snapshot:
        AgentExecutionDecisionIntelligenceAuditSnapshot;



    /**
     * Integration version
     */
    readonly version: string;



    /**
     * Integration creation timestamp
     */
    readonly createdAt: string;

}