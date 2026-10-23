/**
 * MysticOS Runtime Protocol Intelligence Snapshot
 *
 * MCK-029A.5.15
 *
 * Consolidates runtime protocol observation data.
 *
 * MUST NOT:
 * - execute runtime operations
 * - mutate runtime state
 * - alter governance decisions
 */


import type {
    RuntimeProtocolEvidence
} from "./RuntimeProtocolEvidence";


import type {
    RuntimeProtocolVerificationEvidence
} from "./RuntimeProtocolVerificationLayer";


import type {
    RuntimeProtocolVerificationEvidenceSurface
} from "./RuntimeProtocolVerificationEvidenceSurface";



export interface RuntimeProtocolIntelligenceSnapshot {

    module:
        "RUNTIME_PROTOCOL_INTELLIGENCE";


    evidenceId:
        string;


    verificationStatus:
        "VERIFIED"
        | "FAILED";


    governanceAligned:
        boolean;


    protocolVerified:
        boolean;


    observation:
        RuntimeProtocolVerificationEvidenceSurface;


    createdAt:
        number;

}



export class RuntimeProtocolIntelligenceSnapshotBuilder {


    build(
        evidence:
            RuntimeProtocolEvidence,

        verification:
            RuntimeProtocolVerificationEvidence,

        surface:
            RuntimeProtocolVerificationEvidenceSurface

    ):
        RuntimeProtocolIntelligenceSnapshot {


        return {

            module:
                "RUNTIME_PROTOCOL_INTELLIGENCE",


            evidenceId:
                evidence.id,


            verificationStatus:
                verification.verificationStatus,


            governanceAligned:
                verification.governanceAligned,


            protocolVerified:
                verification.protocolVerified,


            observation:
                surface,


            createdAt:
                Date.now()

        };

    }

}