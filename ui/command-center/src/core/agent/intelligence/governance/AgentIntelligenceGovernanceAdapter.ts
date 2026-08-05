/**
 * MysticOS Agent Intelligence Governance Adapter
 *
 * MCK-034.3
 *
 * Provides read-only governance observation
 * access to Agent Intelligence boundary.
 *
 * This file MUST NOT contain:
 * - reasoning execution
 * - decision logic
 * - policy evaluation
 * - authority granting
 * - enforcement logic
 * - mutation logic
 */


import type {
    AgentIntelligenceContract
} from "../AgentIntelligenceContract";

import type {
    AgentIntelligenceEvidence
} from "../evidence/AgentIntelligenceEvidence";



export interface AgentIntelligenceGovernanceAdapter {


    /**
     * Observe intelligence boundary
     */
    observeIntelligence(
        intelligence: AgentIntelligenceContract
    ): AgentIntelligenceEvidence;


}