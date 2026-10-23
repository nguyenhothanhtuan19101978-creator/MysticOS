/**
 * MysticOS Runtime Protocol Intelligence
 * Consumer Governance Command Runtime Provider
 *
 * MCK-029A.5.41
 *
 * Composition root for Runtime Command consumer services.
 *
 * MUST NOT:
 * - execute commands
 * - mutate runtime registry
 * - contain business logic
 * - create governance decisions
 */

import {
    RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeRegistry
} from "./RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeRegistry";

import {
    RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeAccess
} from "./RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeAccess";

import {
    RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeGateway
} from "./RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeGateway";

import {
    RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeService
} from "./RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeService";

import {
    RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeFacade
} from "./RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeFacade";

export class RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeProvider {

    private readonly facade:
        RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeFacade;

    constructor() {

        const registry =
            new RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeRegistry();

        const access =
            new RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeAccess(
                registry
            );

        const gateway =
            new RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeGateway(
                access
            );

        const service =
            new RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeService(
                gateway
            );

        this.facade =
            new RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeFacade(
                service
            );

    }

    getFacade():
        RuntimeProtocolIntelligenceConsumerGovernanceCommandRuntimeFacade {

        return this.facade;

    }

}