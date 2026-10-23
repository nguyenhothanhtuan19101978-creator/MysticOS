/**
 * MysticOS Runtime Protocol Intelligence Dashboard Adapter
 *
 * MCK-029A.5.18
 *
 * Adapts Runtime Protocol Intelligence
 * Command Surface into dashboard data.
 *
 * MUST NOT:
 * - execute commands
 * - mutate state
 * - modify governance decisions
 */


import type {
    RuntimeProtocolIntelligenceCommandSurface
} from "./RuntimeProtocolIntelligenceCommandSurface";



export interface RuntimeProtocolIntelligenceDashboardState {

    module:
        "RUNTIME_PROTOCOL_INTELLIGENCE_DASHBOARD";


    health:
        "HEALTHY"
        | "DEGRADED";


    verificationStatus:
        "VERIFIED"
        | "FAILED";


    governanceAligned:
        boolean;


    protocolVerified:
        boolean;


    evidenceId:
        string;


    lastObserved:
        number;

}



export class RuntimeProtocolIntelligenceDashboardAdapter {


    adapt(
        surface:
            RuntimeProtocolIntelligenceCommandSurface

    ):
        RuntimeProtocolIntelligenceDashboardState {


        return {

            module:
                "RUNTIME_PROTOCOL_INTELLIGENCE_DASHBOARD",


            health:
                surface.status === "VERIFIED"
                    ? "HEALTHY"
                    : "DEGRADED",


            verificationStatus:
                surface.status,


            governanceAligned:
                surface.governanceAligned,


            protocolVerified:
                surface.protocolVerified,


            evidenceId:
                surface.evidenceId,


            lastObserved:
                surface.observedAt

        };

    }

}