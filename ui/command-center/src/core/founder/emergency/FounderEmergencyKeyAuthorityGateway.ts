import type {
    FounderEmergencyKeyRequest,
    FounderEmergencyKeyResult
} from "./FounderEmergencyKeyContract";


export interface FounderEmergencyAuthorityContext {

    requestId: string;

    command:
        FounderEmergencyKeyRequest["command"];

    verified: boolean;

    authority:
        "FOUNDER";

    timestamp: number;
}


export class FounderEmergencyKeyAuthorityGateway {


    verify(
        request:
            FounderEmergencyKeyRequest
    ):
        FounderEmergencyAuthorityContext {


        const verified =
            request.authority ===
            "FOUNDER"
            &&
            request.mode ===
            "ACTIVATED";


        return {

            requestId:
                request.keyId,

            command:
                request.command,

            verified,

            authority:
                "FOUNDER",

            timestamp:
                Date.now()
        };
    }
}