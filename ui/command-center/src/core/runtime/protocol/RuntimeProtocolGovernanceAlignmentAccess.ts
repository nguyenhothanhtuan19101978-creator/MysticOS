/**
 * MysticOS Runtime Protocol Governance Alignment Access Layer
 *
 * MCK-029A.7.4
 *
 * Provides standardized read-only access
 * to governance alignment observations.
 *
 * This file MUST NOT contain:
 * - execution logic
 * - governance decision logic
 * - approval logic
 * - mutation logic
 * - authority escalation logic
 */


import {
    RuntimeProtocolGovernanceAlignmentRegistry
} from "./RuntimeProtocolGovernanceAlignmentRegistry";


import type {
    RuntimeProtocolGovernanceAlignmentSnapshot
} from "./RuntimeProtocolIntelligenceGovernanceAlignmentContract";




export class RuntimeProtocolGovernanceAlignmentAccess {


    private readonly registry:
        RuntimeProtocolGovernanceAlignmentRegistry;



    constructor(
        registry:
            RuntimeProtocolGovernanceAlignmentRegistry
    ) {

        this.registry = registry;

    }



    /**
     * Retrieve governance alignment observation.
     *
     * Read-only access.
     */
    getAlignment(
        key: string,
        registryKey: string,
        contextKey: string
    ):
        RuntimeProtocolGovernanceAlignmentSnapshot | undefined {


        const provider =
            this.registry.get(
                key
            );



        if (!provider) {

            return undefined;

        }



        return provider.getAlignment(
            registryKey,
            contextKey
        );

    }



    /**
     * Check provider availability.
     */
    available(
        key: string
    ):
        boolean {

        return this.registry.has(
            key
        );

    }

}