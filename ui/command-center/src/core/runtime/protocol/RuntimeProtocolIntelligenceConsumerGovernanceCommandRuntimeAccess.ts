/**
 * MysticOS Runtime Protocol Intelligence
 * Consumer Governance Command Runtime Access
 *
 * MCK-029A.5.37
 *
 * Read-only access to Runtime Command Registry.
 *
 * MUST NOT:
 * - execute commands
 * - mutate registry
 * - override governance
 * - create runtime decisions
 */

import type {
    RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeRegistryEntry
} from "./RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeRegistry";

import {
    RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeRegistry
} from "./RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeRegistry";



export class RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeAccess {

    private readonly registry:
        RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeRegistry;



    constructor(
        registry:
            RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeRegistry
    ) {

        this.registry = registry;

    }



    get(
        id: string
    ):
        RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeRegistryEntry
        | undefined {

        return this.registry.get(id);

    }



    list():
        readonly RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeRegistryEntry[] {

        return this.registry.list();

    }



    has(
        id: string
    ): boolean {

        return this.registry.get(id) !== undefined;

    }

}