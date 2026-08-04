/**
 * MysticOS Runtime Protocol Verification Evidence Surface
 *
 * MCK-029A.5.14
 *
 * Exposes verification evidence
 * for operational intelligence observation.
 *
 * MUST NOT:
 * - execute runtime actions
 * - mutate protocol state
 * - modify governance decisions
 */


import type {
    RuntimeProtocolVerificationEvidence
} from "./RuntimeProtocolVerificationLayer";



export interface RuntimeProtocolVerificationEvidenceSurface {

    module:
        "RUNTIME_PROTOCOL_VERIFICATION";

    status:
        "VERIFIED"
        | "FAILED";

    evidenceId: string;

    governanceAligned: boolean;

    protocolVerified: boolean;

    observedAt: number;

}



export class RuntimeProtocolVerificationEvidenceSurfaceAdapter {


    expose(
        evidence:
            RuntimeProtocolVerificationEvidence
    ):
        RuntimeProtocolVerificationEvidenceSurface {


        return {

            module:
                "RUNTIME_PROTOCOL_VERIFICATION",

            status:
                evidence.verificationStatus,

            evidenceId:
                evidence.id,

            governanceAligned:
                evidence.governanceAligned,

            protocolVerified:
                evidence.protocolVerified,

            observedAt:
                evidence.timestamp

        };

    }

}