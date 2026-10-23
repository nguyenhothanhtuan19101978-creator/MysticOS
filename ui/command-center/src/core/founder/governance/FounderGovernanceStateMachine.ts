export type FounderGovernanceState =

    | "INITIALIZING"

    | "STABLE"

    | "OBSERVATION"

    | "WARNING"

    | "PROTECTION"

    | "EMERGENCY"

    | "RECOVERY";



export interface FounderGovernanceTransitionRequest {


    current:
        FounderGovernanceState;


    target:
        FounderGovernanceState;


    founderApproved:
        boolean;


    timestamp:
        number;
}



export interface FounderGovernanceTransitionResult {


    allowed:
        boolean;


    from:
        FounderGovernanceState;


    to:
        FounderGovernanceState;


    reason:
        string;


    authority:
        "FOUNDER";


    timestamp:
        number;
}



export class FounderGovernanceStateMachine {



    transition(

        request:
            FounderGovernanceTransitionRequest

    ):
        FounderGovernanceTransitionResult {


        const allowed =
            request.founderApproved;



        return {


            allowed,


            from:
                request.current,


            to:
                request.target,


            reason:

                allowed

                    ? "Founder governance state transition approved"

                    : "Founder approval required",


            authority:
                "FOUNDER",


            timestamp:
                Date.now()
        };
    }
}