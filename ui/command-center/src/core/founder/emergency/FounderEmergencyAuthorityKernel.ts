import type {
    FounderEmergencyProtectionRequest
} from "./FounderEmergencyProtectionContract";


export interface FounderEmergencyAuthorityContext {

    requestId: string;

    approved: boolean;

    action:
        FounderEmergencyProtectionRequest["requestedAction"];

    authority:
        "FOUNDER";

    timestamp: number;
}


export class FounderEmergencyAuthorityKernel {


    validate(
        request:
            FounderEmergencyProtectionRequest
    ):
        FounderEmergencyAuthorityContext {


        const approved =
            request.authority ===
            "FOUNDER";


        return {

            requestId:
                request.id,

            approved,

            action:
                request.requestedAction,

            authority:
                "FOUNDER",

            timestamp:
                Date.now()
        };
    }
}