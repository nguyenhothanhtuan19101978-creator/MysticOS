export interface FounderAuthorityValidationRequest {


    command:
        string;


    founderIdentityConfirmed:
        boolean;


    sovereigntyTokenValid:
        boolean;


    timestamp:
        number;
}



export interface FounderAuthorityValidationResult {


    valid:
        boolean;


    command:
        string;


    reason:
        string;


    authority:
        "FOUNDER";


    timestamp:
        number;
}



export class FounderSovereigntyAuthorityValidationEngine {



    validate(

        request:
            FounderAuthorityValidationRequest

    ):
        FounderAuthorityValidationResult {



        const valid =
            request.founderIdentityConfirmed
            &&
            request.sovereigntyTokenValid;



        return {


            valid,


            command:
                request.command,


            reason:

                valid

                    ? "Founder authority validated"

                    : "Founder authority validation failed",


            authority:
                "FOUNDER",


            timestamp:
                Date.now()
        };
    }
}