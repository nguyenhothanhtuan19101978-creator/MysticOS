/**
 * MysticOS Agent Execution Decision Intelligence
 * Observation Provider Factory
 *
 * MCK-030.9
 *
 * Creates read-only observation providers.
 *
 * MUST NOT contain:
 * - execution logic
 * - decision authority
 * - governance mutation
 * - runtime invocation
 */


import type {
    AgentExecutionDecisionIntelligenceAuditIntegrationContract
} from "../../audit/integration/AgentExecutionDecisionIntelligenceAuditIntegrationContract";


import type {
    AgentExecutionDecisionIntelligenceObservationProviderContract
} from "../AgentExecutionDecisionIntelligenceObservationProviderContract";



export class AgentExecutionDecisionIntelligenceObservationProviderFactory {


    static create(
        audit:
            AgentExecutionDecisionIntelligenceAuditIntegrationContract
    ): AgentExecutionDecisionIntelligenceObservationProviderContract {


        return {

            audit,

            version: "1.0",

            createdAt: new Date().toISOString()

        };
    }
}