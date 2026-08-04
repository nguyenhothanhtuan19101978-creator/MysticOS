/**
 * MysticOS Runtime Protocol Intelligence
 * Consumer Governance Command Runtime Surface
 *
 * MCK-029A.5.35
 *
 * Exposes governance command runtime observations
 * to Runtime Protocol Intelligence.
 *
 * MUST NOT:
 * - execute commands
 * - mutate runtime state
 * - create governance decisions
 * - bypass governance
 */

import type {
    RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeBridge
} from "./RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeBridge";

export interface RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeSurface {

    module:
        "RUNTIME_PROTOCOL_INTELLIGENCE_CONSUMER_GOVERNANCE_COMMAND_RUNTIME_SURFACE";

    source:
        "GOVERNANCE_COMMAND_RUNTIME_BRIDGE";

    command:
        string;

    status:
        "HEALTHY"
        | "WARNING"
        | "CRITICAL";

    publishedAt:
        number;
}

export class RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeSurfaceAdapter {

    publish(
        bridge:
            RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeBridge

    ):
        RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeSurface {

        return {

            module:
                "RUNTIME_PROTOCOL_INTELLIGENCE_CONSUMER_GOVERNANCE_COMMAND_RUNTIME_SURFACE",

            source:
                "GOVERNANCE_COMMAND_RUNTIME_BRIDGE",

            command:
                bridge.command,

            status:
                bridge.status,

            publishedAt:
                bridge.runtimeObservedAt

        };

    }

}