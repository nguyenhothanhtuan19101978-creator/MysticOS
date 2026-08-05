/**
 * MysticOS Agent Skill Marketplace Registry
 *
 * MCK-083.1.2
 *
 * Responsibility:
 * - store published agent skills
 * - provide capability discovery
 * - support skill lookup
 *
 * MUST NOT contain:
 * - execution logic
 * - agent scheduling
 * - mission assignment
 * - runtime mutation
 */


import type {
    AgentSkill,
    AgentSkillCapabilityType
} from "./AgentSkill";



export class AgentSkillMarketplaceRegistry {


    private readonly skills =
        new Map<string, AgentSkill>();



    /**
     * Register a new skill
     */
    register(
        skill: AgentSkill
    ): void {

        this.skills.set(
            skill.skillId,
            skill
        );
    }



    /**
     * Retrieve skill by identifier
     */
    getSkill(
        skillId: string
    ): AgentSkill | undefined {

        return this.skills.get(skillId);
    }



    /**
     * Discover all active skills
     */
    discover(): AgentSkill[] {

        return Array.from(
            this.skills.values()
        )
        .filter(
            skill =>
                skill.status === "ACTIVE"
        );
    }



    /**
     * Find skills by capability type
     */
    findByCapability(
        capabilityType: AgentSkillCapabilityType
    ): AgentSkill[] {

        return this.discover()
            .filter(
                skill =>
                    skill.capabilityType === capabilityType
            );
    }



    /**
     * Check skill existence
     */
    hasSkill(
        skillId: string
    ): boolean {

        return this.skills.has(
            skillId
        );
    }



    /**
     * Current registry size
     */
    size(): number {

        return this.skills.size;
    }
}