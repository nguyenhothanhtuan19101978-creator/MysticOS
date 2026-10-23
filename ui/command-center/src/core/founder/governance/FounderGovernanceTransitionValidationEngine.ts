import type {
    FounderGovernanceState
} from "./FounderGovernanceStateMachine";



export interface FounderGovernanceTransitionValidationRequest {


    from:
        FounderGovernanceState;


    to:
        FounderGovernanceState;


    founderApproved:
        boolean;


    emergencyContext:
        boolean;


    timestamp:
        number;
}



export interface FounderGovernanceTransitionValidationResult {


    valid:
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



export class FounderGovernanceTransitionValidationEngine {



    validate(

        request:
            FounderGovernanceTransitionValidationRequest

    ):
        FounderGovernanceTransitionValidationResult {


        const valid =

            request.founderApproved

            &&

            this.isAllowedTransition(

                request.from,

                request.to,

                request.emergencyContext

            );



        return {


            valid,


            from:
                request.from,


            to:
                request.to,


            reason:

                valid

                    ? "Governance transition validated"

                    : "Governance transition blocked",


            authority:
                "FOUNDER",


            timestamp:
                Date.now()
        };
    }



    private isAllowedTransition(

        from:
            FounderGovernanceState,

        to:
            FounderGovernanceState,

        emergency:
            boolean

    ):
        boolean {


        if (
            emergency
            &&
            to === "EMERGENCY"
        ) {

            return true;
        }



        return (
            from !== to
        );
    }
}