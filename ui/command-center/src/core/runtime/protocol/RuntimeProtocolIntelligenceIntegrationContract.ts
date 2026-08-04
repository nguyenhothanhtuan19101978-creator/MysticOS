/**
 * MysticOS Runtime Protocol Intelligence Integration Contract
 *
 * MCK-029A.5.20
 *
 * Defines the unified contract
 * for Runtime Protocol Intelligence integration.
 *
 * MUST NOT:
 * - execute runtime operations
 * - mutate state
 * - change governance decisions
 */


import type {
    RuntimeProtocolIntelligenceSnapshot
} from "./RuntimeProtocolIntelligenceSnapshot";


import type {
    RuntimeProtocolCommandIntelligence
} from "./RuntimeProtocolCommandIntelligenceAdapter";


import type {
    RuntimeProtocolIntelligenceDashboardSurface
} from "./RuntimeProtocolIntelligenceDashboardSurface";



export interface RuntimeProtocolIntelligenceIntegrationContract {


    module:
        "RUNTIME_PROTOCOL_INTELLIGENCE_INTEGRATION";


    snapshot:
        RuntimeProtocolIntelligenceSnapshot;


    command:
        RuntimeProtocolCommandIntelligence;


    dashboard:
        RuntimeProtocolIntelligenceDashboardSurface;


    integratedAt:
        number;

}