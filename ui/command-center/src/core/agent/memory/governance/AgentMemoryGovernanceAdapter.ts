/**
 * MysticOS Agent Memory Governance Adapter
 *
 * MCK-032.3
 *
 * Provides read-only governance observation
 * access to Agent Memory boundary.
 *
 * This file MUST NOT contain:
 * - memory storage logic
 * - memory read/write operations
 * - retrieval logic
 * - learning logic
 * - mutation logic
 * - governance decisions
 */


import type {
    AgentMemoryContract
} from "../AgentMemoryContract";

import type {
    AgentMemoryEvidence
} from "../evidence/AgentMemoryEvidence";



export interface AgentMemoryGovernanceAdapter {


    /**
     * Observe memory boundary
     */
    observeMemory(
        memory: AgentMemoryContract
    ): AgentMemoryEvidence;


}