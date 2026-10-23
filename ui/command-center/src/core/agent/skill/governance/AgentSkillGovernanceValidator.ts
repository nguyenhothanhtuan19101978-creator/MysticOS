/**
 * MysticOS Agent Skill Governance Validator
 *
 * MCK-083.3.2
 *
 * Validates Agent Skill governance metadata.
 *
 * MUST NOT contain:
 * - execution logic
 * - approval workflow
 * - runtime mutation
 */


import type {
    AgentSkill
} from "../AgentSkill";

import type {
    AgentSkillGovernance
} from "./AgentSkillGovernance";



export interface AgentSkillGovernanceValidationResult {

    valid: boolean;

    reason: string;

    governance:
        AgentSkillGovernance;
}



export class AgentSkillGovernanceValidator {


    validate(
        skill: AgentSkill
    ):
        AgentSkillGovernanceValidationResult {


        const governance =
            skill.governance;


        const normalizedGovernance:
            AgentSkillGovernance =
        {
            skillId:
                skill.skillId,

            requiresApproval:
                governance.requiresApproval,

            governanceLevel:
                governance.governanceLevel,

            constitutionalReference:
                governance.constitutionalReference
        };


        if (
            governance.governanceLevel === "CRITICAL" &&
            governance.requiresApproval === false
        ) {

            return {

                valid: false,

                reason:
                    "Critical skill requires governance approval.",

                governance:
                    normalizedGovernance
            };
        }


        return {

            valid: true,

            reason:
                "Skill governance validated.",

            governance:
                normalizedGovernance
        };
    }
}