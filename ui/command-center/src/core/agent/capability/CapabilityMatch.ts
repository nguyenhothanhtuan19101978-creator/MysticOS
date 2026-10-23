/**
 * MysticOS Capability Matching Contract
 *
 * MCK-083.2.1
 *
 * Defines the contract for matching
 * mission requirements with agent skills.
 *
 * MUST NOT contain:
 * - execution logic
 * - agent scheduling
 * - runtime mutation
 * - mission dispatch
 */


export type CapabilityMatchStatus =
    | "MATCHED"
    | "PARTIAL"
    | "REJECTED";


export interface CapabilityRequirement {


    /**
     * Required capability identifier
     */
    capabilityId: string;


    /**
     * Required capability type
     */
    capabilityType: string;


    /**
     * Minimum confidence required
     */
    minimumConfidence?: number;


    /**
     * Requirement metadata
     */
    metadata?: Record<string, unknown>;
}



export interface CapabilityMatchCandidate {


    /**
     * Candidate skill identifier
     */
    skillId: string;


    /**
     * Provider agent
     */
    providerAgentId: string;


    /**
     * Capability score
     */
    score: number;


    /**
     * Matching confidence
     */
    confidence: number;
}



export interface CapabilityMatch {


    /**
     * Unique match identifier
     */
    matchId: string;


    /**
     * Requested capability
     */
    requirement: CapabilityRequirement;


    /**
     * Selected candidate skill
     */
    candidate: CapabilityMatchCandidate;


    /**
     * Match result status
     */
    status: CapabilityMatchStatus;


    /**
     * Explanation metadata
     */
    reasoning?: Record<string, unknown>;


    /**
     * Governance metadata
     */
    governance?: {

        requiresApproval: boolean;

        level:
            | "LOW"
            | "MEDIUM"
            | "HIGH"
            | "CRITICAL";
    };


    /**
     * Creation timestamp
     */
    createdAt: number;
}