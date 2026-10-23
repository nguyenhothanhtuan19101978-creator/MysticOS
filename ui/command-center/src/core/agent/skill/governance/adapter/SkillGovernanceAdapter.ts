/**
 * MysticOS Skill Governance Adapter
 *
 * MCK-083.3.4
 *
 * Bridges skill governance validation
 * with evidence generation.
 *
 * MUST NOT contain:
 * - execution logic
 * - approval workflow
 * - runtime mutation
 */


import type {
    AgentSkill
} from "../../AgentSkill";

import {
    AgentSkillGovernanceValidator
} from "../AgentSkillGovernanceValidator";

import type {
    SkillGovernanceEvidence
} from "../evidence/SkillGovernanceEvidence";



export class SkillGovernanceAdapter {


    private readonly validator:
        AgentSkillGovernanceValidator;


    constructor(
        validator:
            AgentSkillGovernanceValidator
    ) {

        this.validator =
            validator;
    }



    validate(
        skill: AgentSkill
    ):
        {
            valid: boolean;
            evidence: SkillGovernanceEvidence;
        } {


        const result =
            this.validator.validate(skill);



        const evidence:
            SkillGovernanceEvidence =
        {

            evidenceId:
                crypto.randomUUID(),

            type:
                result.valid
                    ? "GOVERNANCE_VALIDATED"
                    : "GOVERNANCE_REJECTED",

            skillId:
                skill.skillId,

            valid:
                result.valid,

            governanceLevel:
                result.governance.governanceLevel,

            reason:
                result.reason,

            timestamp:
                Date.now()
        };


        return {

            valid:
                result.valid,

            evidence
        };
    }
}