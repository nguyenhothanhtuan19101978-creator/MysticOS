/**
 * MysticOS Runtime Protocol Governance Alignment Registry
 *
 * MCK-029A.7.3
 *
 * Registry for governance alignment providers.
 *
 * This file MUST NOT contain:
 * - execution logic
 * - governance decision logic
 * - approval logic
 * - mutation logic
 * - authority escalation logic
 */


import {
    RuntimeProtocolGovernanceAlignmentProvider
} from "./RuntimeProtocolGovernanceAlignmentProvider";




export class RuntimeProtocolGovernanceAlignmentRegistry {


    private readonly providers:
        Map<
            string,
            RuntimeProtocolGovernanceAlignmentProvider
        >;



    constructor() {

        this.providers =
            new Map<
                string,
                RuntimeProtocolGovernanceAlignmentProvider
            >();

    }



    /**
     * Register governance alignment provider.
     */
    register(
        key: string,
        provider: RuntimeProtocolGovernanceAlignmentProvider
    ):
        void {

        this.providers.set(
            key,
            provider
        );

    }



    /**
     * Retrieve governance alignment provider.
     */
    get(
        key: string
    ):
        RuntimeProtocolGovernanceAlignmentProvider | undefined {

        return this.providers.get(
            key
        );

    }



    /**
     * Check provider availability.
     */
    has(
        key: string
    ):
        boolean {

        return this.providers.has(
            key
        );

    }



    /**
     * List registered provider keys.
     */
    keys():
        string[] {

        return Array.from(
            this.providers.keys()
        );

    }

}