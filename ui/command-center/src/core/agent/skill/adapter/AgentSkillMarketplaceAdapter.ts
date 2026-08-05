/**
 * MysticOS Agent Skill Marketplace Adapter
 *
 * MCK-083.1.4
 *
 * Bridges Marketplace Registry
 * with Evidence generation.
 */


import type {
    AgentSkill,
    AgentSkillCapabilityType
} from "../AgentSkill";


import {
    AgentSkillMarketplaceRegistry
} from "../AgentSkillMarketplaceRegistry";


import type {
    SkillMarketplaceEvidence
} from "../evidence/SkillMarketplaceEvidence";



export class AgentSkillMarketplaceAdapter {


    private readonly registry:
        AgentSkillMarketplaceRegistry;



    constructor(
        registry:
            AgentSkillMarketplaceRegistry
    ) {

        this.registry = registry;

    }



    registerSkill(
        skill:
            AgentSkill
    ):
        SkillMarketplaceEvidence {


        this.registry.register(skill);



        return {

            evidenceId:
                crypto.randomUUID(),

            type:
                "SKILL_REGISTERED",

            skillId:
                skill.skillId,

            confidence:
                skill.confidence,

            timestamp:
                Date.now()

        };

    }



    discoverSkills():
        AgentSkill[] {

        return this.registry.discover();

    }



    findSkills(
        capabilityType:
            AgentSkillCapabilityType
    ):
        AgentSkill[] {


        return this.registry.findByCapability(
            capabilityType
        );

    }
}