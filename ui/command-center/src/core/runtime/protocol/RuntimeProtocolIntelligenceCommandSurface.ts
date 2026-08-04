/**
 * MysticOS Runtime Protocol Intelligence Command Surface
 *
 * MCK-029A.5.17
 *
 * Provides read-only command center surface
 * for Runtime Protocol Intelligence.
 *
 * MUST NOT:
 * - execute commands
 * - mutate state
 * - modify governance decisions
 */


import type {
    RuntimeProtocolCommandIntelligence
} from "./RuntimeProtocolCommandIntelligenceAdapter";



export interface RuntimeProtocolIntelligenceCommandSurface {

    module:
        "RUNTIME_PROTOCOL_INTELLIGENCE_COMMAND_SURFACE";


    status:
        "VERIFIED"
        | "FAILED";


    evidenceId:
        string;


    governanceAligned:
        boolean;


    protocolVerified:
        boolean;


    observedAt:
        number;

}



export class RuntimeProtocolIntelligenceCommandSurfaceAdapter {


    expose(
        intelligence:
            RuntimeProtocolCommandIntelligence

    ):
        RuntimeProtocolIntelligenceCommandSurface {


        return {

            module:
                "RUNTIME_PROTOCOL_INTELLIGENCE_COMMAND_SURFACE",


            status:
                intelligence.verificationStatus,


            evidenceId:
                intelligence.evidenceId,


            governanceAligned:
                intelligence.governanceAligned,


            protocolVerified:
                intelligence.protocolVerified,


            observedAt:
                intelligence.observationTime

        };

    }

}