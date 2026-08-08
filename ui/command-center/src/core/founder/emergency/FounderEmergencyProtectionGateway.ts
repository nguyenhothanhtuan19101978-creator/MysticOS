export interface FounderEmergencyProtectionRequest {

    action:
        string;

    reason:
        string;

    emergencyApproved:
        boolean;

    authority:
        "FOUNDER";

    timestamp:
        number;
}



export interface FounderEmergencyProtectionDecision {

    allowed:
        boolean;

    action:
        string;

    reason:
        string;

    nextStep:
        "EXECUTE"
        | "REVIEW";

    authority:
        "FOUNDER";

    timestamp:
        number;
}



export class FounderEmergencyProtectionGateway {


    authorize(
        request:
            FounderEmergencyProtectionRequest
    ):
        FounderEmergencyProtectionDecision {


        const allowed =
            request.authority === "FOUNDER"
            &&
            request.emergencyApproved;



        return {

            allowed,


            action:
                request.action,


            reason:
                allowed

                    ? "Emergency protection request authorized by Founder"

                    : "Emergency protection request requires Founder approval",


            nextStep:
                allowed
                    ? "EXECUTE"
                    : "REVIEW",


            authority:
                "FOUNDER",


            timestamp:
                Date.now()
        };
    }
}