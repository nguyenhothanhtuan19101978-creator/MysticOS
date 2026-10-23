/**
 * MysticOS Runtime Protocol Intelligence
 * Consumer Governance Command Runtime Gateway
 *
 * MCK-029A.5.38
 *
 * Gateway exposing read-only Runtime Command access.
 *
 * MUST NOT:
 * - execute commands
 * - mutate runtime registry
 * - create governance decisions
 * - override authorization
 */

import type {
    RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeRegistryEntry
} from "./RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeRegistry";

import {
    RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeAccess
} from "./RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeAccess";

export class RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeGateway {

    private readonly access:
        RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeAccess;

    constructor(
        access:
            RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeAccess
    ) {

        this.access = access;

    }

    getRuntimeCommand(
        id: string
    ):
        RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeRegistryEntry
        | undefined {

        return this.access.get(id);

    }

    listRuntimeCommands():
        readonly RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeRegistryEntry[] {

        return this.access.list();

    }

    hasRuntimeCommand(
        id: string
    ): boolean {

        return this.access.has(id);

    }

}