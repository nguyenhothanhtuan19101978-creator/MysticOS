/**
 * MysticOS Agent Evidence Intelligence Boundary
 *
 * MCK-035.4
 *
 * Defines the boundary between
 * Agent Evidence and Intelligence systems.
 *
 * This file MUST NOT contain:
 * - evidence interpretation logic
 * - reasoning logic
 * - decision logic
 * - learning logic
 * - execution logic
 * - mutation logic
 */


import type {
    AgentEvidenceContract
} from "../AgentEvidenceContract";



export interface AgentEvidenceIntelligenceBoundary {


    /**
     * Evidence source provided
     * to intelligence layer
     */
    readonly evidence: AgentEvidenceContract;



    /**
     * Intelligence boundary version
     */
    readonly version: string;



    /**
     * Boundary creation timestamp
     */
    readonly createdAt: string;

}