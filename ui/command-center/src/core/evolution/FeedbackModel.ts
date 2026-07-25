// src/core/evolution/FeedbackModel.ts

/**
 * Feedback Rating
 */
export type FeedbackRating =
    | "EXCELLENT"
    | "GOOD"
    | "NEUTRAL"
    | "POOR"
    | "CRITICAL";


/**
 * MysticOS Feedback Model
 *
 * Evaluation of an executed experience.
 */
export interface FeedbackModel {

    /**
     * Unique identifier
     */
    id: string;

    /**
     * Related experience
     */
    experienceId: string;

    /**
     * Overall rating
     */
    rating: FeedbackRating;

    /**
     * Numerical score (0–100)
     */
    score: number;

    /**
     * Summary
     */
    summary: string;

    /**
     * Strengths
     */
    strengths: string[];

    /**
     * Weaknesses
     */
    weaknesses: string[];

    /**
     * Improvement suggestions
     */
    recommendations: string[];

    /**
     * Creation timestamp
     */
    createdAt: number;

    /**
     * Additional metadata
     */
    metadata?: Record<string, unknown>;
}