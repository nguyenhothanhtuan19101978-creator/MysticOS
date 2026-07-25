// src/core/evolution/ExperienceRecord.ts

/**
 * Experience Outcome
 */
export type ExperienceOutcome =
    | "SUCCESS"
    | "PARTIAL_SUCCESS"
    | "FAILED"
    | "CANCELLED";



/**
 * MysticOS Experience Record
 *
 * Represents the real-world outcome
 * of an executed action.
 */
export interface ExperienceRecord {

    /**
     * Unique identifier
     */
    id: string;

    /**
     * Goal associated with this experience
     */
    goalId?: string;

    /**
     * Plan associated with this experience
     */
    planId?: string;

    /**
     * Agent that executed the action
     */
    agentId?: string;

    /**
     * Action description
     */
    action: string;

    /**
     * Expected result
     */
    expectedResult?: string;

    /**
     * Actual result
     */
    actualResult: string;

    /**
     * Execution outcome
     */
    outcome: ExperienceOutcome;

    /**
     * Confidence score (0-100)
     */
    confidence: number;

    /**
     * Execution duration (ms)
     */
    duration: number;

    /**
     * Creation timestamp
     */
    createdAt: number;

    /**
     * Additional metadata
     */
    metadata?: Record<string, unknown>;
}