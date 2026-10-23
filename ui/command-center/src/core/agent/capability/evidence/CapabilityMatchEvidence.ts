/**
 * MysticOS Capability Match Evidence
 *
 * MCK-083.2.3
 *
 * Defines evidence generated from
 * capability matching operations.
 *
 * MUST NOT contain:
 * - execution logic
 * - mission dispatch
 * - runtime mutation
 */


export type CapabilityMatchEvidenceType =
    | "MATCH_CREATED"
    | "MATCH_ACCEPTED"
    | "MATCH_REJECTED";



export interface CapabilityMatchEvidence {


    /**
     * Unique evidence identifier
     */
    evidenceId: string;


    /**
     * Evidence type
     */
    type: CapabilityMatchEvidenceType;


    /**
     * Related match identifier
     */
    matchId: string;


    /**
     * Related skill identifier
     */
    skillId: string;


    /**
     * Provider agent
     */
    providerAgentId: string;


    /**
     * Matching score
     */
    score: number;


    /**
     * Confidence level
     */
    confidence: number;


    /**
     * Timestamp
     */
    timestamp: number;


    /**
     * Additional metadata
     */
    metadata?: Record<string, unknown>;
}