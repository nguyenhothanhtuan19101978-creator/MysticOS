/**
 * MysticOS Agent Runtime Governance Adapter
 *
 * MCK-031.3
 *
 * Provides read-only governance observation
 * access to Agent Runtime state.
 *
 * This file MUST NOT contain:
 * - execution logic
 * - runtime control logic
 * - lifecycle transitions
 * - permission enforcement
 * - mutation logic
 */


import type {
    AgentRuntimeContract
} from "../AgentRuntimeContract";

import type {
    AgentRuntimeEvidence
} from "../evidence/AgentRuntimeEvidence";



export interface AgentRuntimeGovernanceAdapter {


    /**
     * Observe runtime state
     */
    observeRuntime(
        runtime: AgentRuntimeContract
    ): AgentRuntimeEvidence;


}