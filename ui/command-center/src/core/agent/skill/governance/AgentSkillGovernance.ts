/**
 * MysticOS Agent Skill Governance Contract
 *
 * MCK-083.3
 *
 * Canonical governance contract shared by
 * governance validation and command surfaces.
 *
 * MUST NOT contain:
 * - execution logic
 * - runtime mutation
 * - approval workflow
 */

import type {
    AgentSkillGovernanceMetadata
} from "../AgentSkill";


export interface AgentSkillGovernance
    extends AgentSkillGovernanceMetadata {

    /**
     * Skill identifier.
     */
    skillId: string;

}