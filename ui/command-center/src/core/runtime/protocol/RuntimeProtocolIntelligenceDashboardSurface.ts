/**
 * MysticOS Runtime Protocol Intelligence Dashboard Surface
 *
 * MCK-029A.5.19
 *
 * Exposes Runtime Protocol Intelligence
 * dashboard observation state.
 *
 * MUST NOT:
 * - execute commands
 * - mutate runtime state
 * - alter governance decisions
 */


import type {
    RuntimeProtocolIntelligenceDashboardState
} from "./RuntimeProtocolIntelligenceDashboardAdapter";



export interface RuntimeProtocolIntelligenceDashboardSurface {

    module:
        "RUNTIME_PROTOCOL_INTELLIGENCE_DASHBOARD_SURFACE";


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


    observedAt:
        number;

}



export class RuntimeProtocolIntelligenceDashboardSurfaceAdapter {


    expose(
        dashboard:
            RuntimeProtocolIntelligenceDashboardState

    ):
        RuntimeProtocolIntelligenceDashboardSurface {


        return {

            module:
                "RUNTIME_PROTOCOL_INTELLIGENCE_DASHBOARD_SURFACE",


            health:
                dashboard.health,


            verificationStatus:
                dashboard.verificationStatus,


            governanceAligned:
                dashboard.governanceAligned,


            protocolVerified:
                dashboard.protocolVerified,


            evidenceId:
                dashboard.evidenceId,


            observedAt:
                dashboard.lastObserved

        };

    }

}