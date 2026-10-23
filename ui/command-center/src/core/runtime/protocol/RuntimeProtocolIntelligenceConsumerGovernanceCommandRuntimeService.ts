/**
 * MysticOS Runtime Protocol Intelligence
 * Consumer Governance Command Runtime Service
 *
 * MCK-029A.5.39
 *
 * Read-only service for Runtime Command consumers.
 *
 * MUST NOT:
 * - execute commands
 * - mutate registry
 * - create governance decisions
 * - bypass authorization
 */

import type {
    RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeRegistryEntry
} from "./RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeRegistry";

import {
    RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeGateway
} from "./RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeGateway";



export class RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeService {

    private readonly gateway:
        RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeGateway;

    constructor(
        gateway:
            RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeGateway
    ) {

        this.gateway = gateway;

    }

    getCommand(
        id: string
    ):
        RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeRegistryEntry
        | undefined {

        return this.gateway.getRuntimeCommand(id);

    }

    listCommands():
        readonly RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeRegistryEntry[] {

        return this.gateway.listRuntimeCommands();

    }

    hasCommand(
        id: string
    ): boolean {

        return this.gateway.hasRuntimeCommand(id);

    }

}