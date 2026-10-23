/**
 * MysticOS Agent Skill Contract
 *
 * MCK-083.1.1
 *
 * Defines the immutable contract of an Agent Skill.
 *
 * This file MUST NOT contain:
 * - execution logic
 * - runtime mutation
 * - agent scheduling
 * - marketplace operations
 *
 * Responsibility:
 * - describe capability offered by an Agent
 * - provide metadata for discovery
 * - support governance and evidence layers
 */


export type AgentSkillStatus =
    | "ACTIVE"
    | "DEPRECATED"
    | "SUSPENDED";


export type AgentSkillCapabilityType =
    | "REASONING"
    | "PLANNING"
    | "OBSERVATION"
    | "MEMORY"
    | "ANALYSIS"
    | "EXECUTION"
    | "GOVERNANCE"
    | "COMMUNICATION"
    | "CUSTOM";


export interface AgentSkillRequirement {

    /**
     * Required capability identifier
     */
    capabilityId: string;


    /**
     * Minimum acceptable version
     */
    minimumVersion?: string;


    /**
     * Optional requirement metadata
     */
    metadata?: Record<string, unknown>;
}



export interface AgentSkillGovernanceMetadata {

    /**
     * Whether this skill requires governance approval
     */
    requiresApproval: boolean;


    /**
     * Governance classification
     */
    governanceLevel:
        | "LOW"
        | "MEDIUM"
        | "HIGH"
        | "CRITICAL";


    /**
     * Constitutional alignment reference
     */
    constitutionalReference?: string;
}



export interface AgentSkill {

    /**
     * Unique skill identifier
     */
    skillId: string;


    /**
     * Human-readable skill name
     */
    name: string;


    /**
     * Skill description
     */
    description: string;


    /**
     * Capability classification
     */
    capabilityType: AgentSkillCapabilityType;


    /**
     * Skill version
     */
    version: string;


    /**
     * Agent providing this skill
     */
    providerAgentId: string;


    /**
     * Required dependencies
     */
    requirements: AgentSkillRequirement[];


    /**
     * Confidence score
     */
    confidence: number;


    /**
     * Current lifecycle state
     */
    status: AgentSkillStatus;


    /**
     * Governance metadata
     */
    governance: AgentSkillGovernanceMetadata;


    /**
     * Creation timestamp
     */
    createdAt: number;
}