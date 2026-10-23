/**
 * MysticOS Agent Evidence Aggregation
 *
 * MCK-035.2
 *
 * Defines aggregation boundary for
 * Agent evidence sources.
 *
 * This file MUST NOT contain:
 * - evidence analysis logic
 * - decision logic
 * - authority logic
 * - execution logic
 * - mutation logic
 */


import type {
    AgentEvidenceContract
} from "../AgentEvidenceContract";



export interface AgentEvidenceAggregation {


    /**
     * Unified evidence source
     */
    readonly evidence: AgentEvidenceContract;



    /**
     * Aggregation identifier
     */
    readonly id: string;



    /**
     * Aggregation timestamp
     */
    readonly aggregatedAt: string;



    /**
     * Aggregation contract version
     */
    readonly version: string;

}