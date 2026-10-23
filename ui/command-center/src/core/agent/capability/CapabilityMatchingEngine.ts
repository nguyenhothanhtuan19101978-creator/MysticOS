/**
 * MysticOS Capability Matching Engine
 *
 * MCK-083.2.2
 *
 * Evaluates compatibility between
 * capability requirements and skills.
 *
 * MUST NOT contain:
 * - execution logic
 * - mission dispatch
 * - runtime mutation
 */


import type {
    AgentSkill
} from "../skill/AgentSkill";

import type {
    CapabilityMatch,
    CapabilityRequirement
} from "./CapabilityMatch";



export class CapabilityMatchingEngine {


    match(
        requirement: CapabilityRequirement,
        skills: AgentSkill[]
    ): CapabilityMatch[] {


        return skills
            .filter(
                skill =>
                    skill.capabilityType ===
                    requirement.capabilityType
            )
            .map(
                skill => {

                    const score =
                        skill.confidence;


                    return {

                        matchId:
                            crypto.randomUUID(),

                        requirement,

                        candidate: {

                            skillId:
                                skill.skillId,

                            providerAgentId:
                                skill.providerAgentId,

                            score,

                            confidence:
                                skill.confidence
                        },


                        status:
                            score >=
                            (requirement.minimumConfidence ?? 0)
                                ? "MATCHED"
                                : "PARTIAL",


                        reasoning: {

                            capabilityMatched:
                                true
                        },


                        governance: {

                            requiresApproval:
                                skill.governance.requiresApproval,

                            level:
                                skill.governance.governanceLevel
                        },


                        createdAt:
                            Date.now()
                    };
                }
            );
    }
}