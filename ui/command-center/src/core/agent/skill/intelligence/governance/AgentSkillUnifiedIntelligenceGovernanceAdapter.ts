/**
 * MysticOS Agent Skill Unified Intelligence Governance Adapter
 *
 * MCK-083.8.2
 *
 * Combines intelligence and governance
 * into unified observation snapshot.
 *
 * MUST NOT contain:
 * - execution logic
 * - approval logic
 * - runtime mutation
 */


import type {
    AgentSkillIntelligenceSnapshot
} from "../AgentSkillIntelligenceSnapshot";

import type {
    AgentSkillUnifiedIntelligenceGovernanceSnapshot
} from "./AgentSkillUnifiedIntelligenceGovernanceSnapshot";



export class AgentSkillUnifiedIntelligenceGovernanceAdapter {


    createSnapshot(
        intelligence:
            AgentSkillIntelligenceSnapshot
    ):
        AgentSkillUnifiedIntelligenceGovernanceSnapshot {


        return {

            skillId:
                intelligence.skillId,


            state:
                intelligence.state === "AVAILABLE"
                    ? "HEALTHY"
                    : "DEGRADED",


            capability: {

                type:
                    intelligence.capabilityType,

                confidence:
                    intelligence.confidence
            },


            governance: {

                level:
                    intelligence.governance.level,


                status:
                    intelligence.governance.requiresApproval
                        ? "REVIEW_REQUIRED"
                        : "APPROVED"
            },


            evidenceIds:
                intelligence.evidenceIds,


            timestamp:
                Date.now()
        };
    }
}