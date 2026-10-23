/**
 * MysticOS Agent Execution Decision Intelligence
 * Governance Adapter Factory
 *
 * MCK-030.3
 *
 * Creates immutable governance adapter instances.
 *
 * MUST NOT contain:
 * - authorization logic
 * - decision authority
 * - execution approval
 * - mutation logic
 */


import type {
    AgentExecutionDecisionIntelligenceContract
} from "../../AgentExecutionDecisionIntelligenceContract";


import type {
    AgentExecutionDecisionIntelligenceEvidence
} from "../../evidence/AgentExecutionDecisionIntelligenceEvidence";


import type {
    AgentExecutionDecisionIntelligenceGovernanceAdapter
} from "../AgentExecutionDecisionIntelligenceGovernanceAdapter";



export class AgentExecutionDecisionIntelligenceGovernanceAdapterFactory {


    static create(
        intelligence: AgentExecutionDecisionIntelligenceContract,
        evidence: AgentExecutionDecisionIntelligenceEvidence
    ): AgentExecutionDecisionIntelligenceGovernanceAdapter {


        return {

            intelligence,

            evidence,

            version: "1.0",

            createdAt: new Date().toISOString()

        };
    }
}