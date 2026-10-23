/**
 * MysticOS Agent Execution Decision Intelligence
 * Audit Snapshot Factory
 *
 * MCK-030.5
 *
 * Creates immutable audit snapshots.
 *
 * MUST NOT contain:
 * - execution logic
 * - decision authority
 * - governance mutation
 * - persistence logic
 */


import type {
    AgentExecutionDecisionIntelligenceAuditSnapshot
} from "../AgentExecutionDecisionIntelligenceAuditSnapshot";


import type {
    AgentExecutionDecisionIntelligenceGovernanceAdapter
} from "../../governance/AgentExecutionDecisionIntelligenceGovernanceAdapter";



export class AgentExecutionDecisionIntelligenceAuditSnapshotFactory {


    static create(
        adapter: AgentExecutionDecisionIntelligenceGovernanceAdapter,
        evidenceValid: boolean,
        observation: string
    ): AgentExecutionDecisionIntelligenceAuditSnapshot {


        return {

            id: crypto.randomUUID(),

            timestamp: new Date().toISOString(),

            source: adapter.intelligence.id,

            evidenceValid,

            governanceVersion: adapter.version,

            observation

        };
    }
}