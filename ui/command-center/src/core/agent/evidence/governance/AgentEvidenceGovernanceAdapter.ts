/**
 * MysticOS Agent Evidence Governance Adapter
 *
 * MCK-035.3
 *
 * Provides read-only governance observation
 * access to unified Agent Evidence.
 *
 * This file MUST NOT contain:
 * - evidence evaluation logic
 * - governance decisions
 * - authority logic
 * - enforcement logic
 * - mutation logic
 */


import type {
    AgentEvidenceContract
} from "../AgentEvidenceContract";



export interface AgentEvidenceGovernanceAdapter {


    /**
     * Evidence source observed
     * by governance layer
     */
    readonly evidence: AgentEvidenceContract;



    /**
     * Adapter version
     */
    readonly version: string;



    /**
     * Observation timestamp
     */
    readonly observedAt: string;

}