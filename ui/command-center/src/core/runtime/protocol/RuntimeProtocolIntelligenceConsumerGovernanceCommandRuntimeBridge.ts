/**
 * MysticOS Runtime Protocol Intelligence
 * Consumer Governance Command Runtime Bridge
 *
 * MCK-029A.5.34
 *
 * Bridges governance command integration into
 * Runtime Protocol Intelligence runtime observation.
 *
 * MUST NOT:
 * - execute commands
 * - mutate runtime state
 * - override governance
 * - create decisions
 */

import type {
    RuntimeProtocolIntelligenceConsumerGovernanceCommandIntegration
} from "./RuntimeProtocolIntelligenceConsumerGovernanceCommandIntegration";

export interface RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeBridge {

    module:
        "RUNTIME_PROTOCOL_INTELLIGENCE_CONSUMER_GOVERNANCE_COMMAND_RUNTIME_BRIDGE";

    source:
        "GOVERNANCE_COMMAND_INTEGRATION";

    command:
        string;

    status:
        "HEALTHY"
        | "WARNING"
        | "CRITICAL";

    runtimeObservedAt:
        number;
}

export class RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeBridgeAdapter {

    bridge(
        integration:
            RuntimeProtocolIntelligenceConsumerGovernanceCommandIntegration

    ):
        RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeBridge {

        return {

            module:
                "RUNTIME_PROTOCOL_INTELLIGENCE_CONSUMER_GOVERNANCE_COMMAND_RUNTIME_BRIDGE",

            source:
                "GOVERNANCE_COMMAND_INTEGRATION",

            command:
                integration.command,

            status:
                integration.status,

            runtimeObservedAt:
                integration.integratedAt

        };

    }

}