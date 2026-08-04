/**
 * MysticOS Runtime Protocol Intelligence
 * Consumer Governance Command Runtime Registry
 *
 * MCK-029A.5.36
 *
 * Registers published runtime command observations.
 *
 * MUST NOT:
 * - execute commands
 * - mutate runtime state
 * - override governance
 * - create decisions
 */

import type {
    RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeSurface
} from "./RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeSurface";

export interface RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeRegistryEntry {

    id: string;

    command: string;

    status:
        | "HEALTHY"
        | "WARNING"
        | "CRITICAL";

    registeredAt: number;
}

export class RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeRegistry {

    private readonly registry =
        new Map<
            string,
            RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeRegistryEntry
        >();

    register(
        surface:
            RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeSurface
    ): RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeRegistryEntry {

        const entry: RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeRegistryEntry = {

            id:
                `${surface.command}:${surface.publishedAt}`,

            command:
                surface.command,

            status:
                surface.status,

            registeredAt:
                surface.publishedAt

        };

        this.registry.set(
            entry.id,
            entry
        );

        return entry;

    }

    get(
        id: string
    ):
        RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeRegistryEntry | undefined {

        return this.registry.get(id);

    }

    list():
        readonly RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeRegistryEntry[] {

        return [
            ...this.registry.values()
        ];

    }

}