/**
 * MysticOS Agent Execution Decision Intelligence
 * Observation Provider Contract
 *
 * MCK-030.8
 *
 * Defines read-only observation boundary
 * between Decision Intelligence and
 * external observation surfaces.
 *
 * MUST NOT contain:
 * - execution logic
 * - decision authority
 * - governance mutation
 * - runtime invocation
 */


import type {
    AgentExecutionDecisionIntelligenceAuditIntegrationContract
} from "../audit/integration/AgentExecutionDecisionIntelligenceAuditIntegrationContract";



export interface AgentExecutionDecisionIntelligenceObservationProviderContract {


    /**
     * Audit integration exposed
     * for observation
     */
    readonly audit:
        AgentExecutionDecisionIntelligenceAuditIntegrationContract;



    /**
     * Provider version
     */
    readonly version: string;



    /**
     * Provider creation timestamp
     */
    readonly createdAt: string;

}