/**
 * MysticOS Runtime Protocol Intelligence
 * Consumer Governance Command Runtime Facade
 *
 * MCK-029A.5.40
 *
 * Unified read-only facade for Runtime Command consumers.
 *
 * MUST NOT:
 * - execute commands
 * - mutate runtime registry
 * - create governance decisions
 * - bypass governance boundaries
 */

import type {
    RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeRegistryEntry
} from "./RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeRegistry";

import {
    RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeService
} from "./RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeService";

export class RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeFacade {

    private readonly service:
        RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeService;

    constructor(
        service:
            RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeService
    ) {

        this.service = service;

    }

    getCommand(
        id: string
    ):
        RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeRegistryEntry
        | undefined {

        return this.service.getCommand(id);

    }

    listCommands():
        readonly RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeRegistryEntry[] {

        return this.service.listCommands();

    }

    hasCommand(
        id: string
    ): boolean {

        return this.service.hasCommand(id);

    }

}