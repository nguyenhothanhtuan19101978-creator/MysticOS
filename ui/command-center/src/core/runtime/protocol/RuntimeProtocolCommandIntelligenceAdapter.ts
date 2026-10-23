/**
 * MysticOS Runtime Protocol Command Intelligence Adapter
 *
 * MCK-029A.5.16
 *
 * Adapts Runtime Protocol Intelligence
 * into Command Center observation data.
 *
 * MUST NOT:
 * - execute commands
 * - mutate runtime state
 * - bypass governance
 */


import type {
    RuntimeProtocolIntelligenceSnapshot
} from "./RuntimeProtocolIntelligenceSnapshot";



export interface RuntimeProtocolCommandIntelligence {

    module:
        "RUNTIME_PROTOCOL_COMMAND_INTELLIGENCE";


    evidenceId:
        string;


    verificationStatus:
        "VERIFIED"
        | "FAILED";


    governanceAligned:
        boolean;


    protocolVerified:
        boolean;


    observationTime:
        number;

}



export class RuntimeProtocolCommandIntelligenceAdapter {


    adapt(
        snapshot:
            RuntimeProtocolIntelligenceSnapshot

    ):
        RuntimeProtocolCommandIntelligence {


        return {

            module:
                "RUNTIME_PROTOCOL_COMMAND_INTELLIGENCE",


            evidenceId:
                snapshot.evidenceId,


            verificationStatus:
                snapshot.verificationStatus,


            governanceAligned:
                snapshot.governanceAligned,


            protocolVerified:
                snapshot.protocolVerified,


            observationTime:
                snapshot.createdAt

        };

    }

}