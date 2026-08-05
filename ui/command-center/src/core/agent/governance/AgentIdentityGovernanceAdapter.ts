/**
 * MysticOS Agent Identity Governance Adapter
 *
 * MCK-030.4
 *
 * Provides read-only governance observation
 * access to Agent Identity information.
 *
 * This file MUST NOT contain:
 * - execution logic
 * - lifecycle control
 * - permission granting
 * - mutation logic
 */


import type {
    AgentIdentityContract
} from "../AgentIdentityContract";

import type {
    AgentIdentityEvidence
} from "../evidence/AgentIdentityEvidence";



export interface AgentIdentityGovernanceAdapter {


    /**
     * Observe agent identity
     */
    observeIdentity(
        identity: AgentIdentityContract
    ): AgentIdentityEvidence;


}