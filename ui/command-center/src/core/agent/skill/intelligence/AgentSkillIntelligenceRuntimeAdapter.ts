/**
 * MysticOS Agent Skill Intelligence Runtime Adapter
 *
 * MCK-083.5.2
 *
 * Bridges Agent Skill metadata
 * into intelligence runtime snapshots.
 *
 * MUST NOT contain:
 * - execution logic
 * - runtime mutation
 * - mission control
 */


import type {
    AgentSkill
} from "../AgentSkill";

import type {
    AgentSkillIntelligenceSnapshot
} from "./AgentSkillIntelligenceSnapshot";



export class AgentSkillIntelligenceRuntimeAdapter {


    createSnapshot(
        skill: AgentSkill,
        evidenceIds: string[] = []
    ):
        AgentSkillIntelligenceSnapshot {


        return {

            skillId:
                skill.skillId,


            providerAgentId:
                skill.providerAgentId,


            state:
                skill.status === "ACTIVE"
                    ? "AVAILABLE"
                    : "DEGRADED",


            capabilityType:
                skill.capabilityType,


            confidence:
                skill.confidence,


            governance: {

                level:
                    skill.governance.governanceLevel,


                requiresApproval:
                    skill.governance.requiresApproval
            },


            evidenceIds,


            timestamp:
                Date.now()
        };
    }
}