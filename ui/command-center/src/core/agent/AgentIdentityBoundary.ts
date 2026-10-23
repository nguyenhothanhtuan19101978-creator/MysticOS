/**
 * MysticOS Agent Identity Boundary
 *
 * MCK-030.5
 *
 * Defines the integration boundary between
 * Agent Identity and MysticOS Core systems.
 *
 * This file MUST NOT contain:
 * - execution logic
 * - runtime activation
 * - lifecycle management
 * - permission enforcement
 * - mutation logic
 */


import type {
    AgentIdentityContract
} from "./AgentIdentityContract";

import type {
    AgentIdentityEvidence
} from "./evidence/AgentIdentityEvidence";



export interface AgentIdentityBoundary {


    /**
     * Provides agent identity observation
     */
    readonly identity: AgentIdentityContract;



    /**
     * Provides identity evidence
     */
    readonly evidence: AgentIdentityEvidence;



    /**
     * Boundary contract version
     */
    readonly version: string;

}