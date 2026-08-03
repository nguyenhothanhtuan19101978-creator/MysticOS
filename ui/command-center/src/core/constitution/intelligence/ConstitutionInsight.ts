/**
 * MysticOS Constitution Intelligence
 *
 * Read-only interpretation output.
 *
 * Rule:
 * - Insight observes
 * - Insight explains
 * - Insight has no authority
 */

export type ConstitutionInsightSeverity =
    | "INFO"
    | "WARNING"
    | "CRITICAL";


export interface ConstitutionInsight {

    /**
     * Original evidence reference
     */
    evidenceId: string;


    /**
     * Interpretation severity
     */
    severity: ConstitutionInsightSeverity;


    /**
     * Short human readable summary
     */
    summary: string;


    /**
     * Detailed explanation
     */
    explanation: string;


    /**
     * Related domains
     */
    affectedDomains: string[];


    /**
     * Confidence inherited from evidence
     */
    confidence: number;


    /**
     * Immutable boundary
     */
    readonly: true;


    createdAt: number;
}