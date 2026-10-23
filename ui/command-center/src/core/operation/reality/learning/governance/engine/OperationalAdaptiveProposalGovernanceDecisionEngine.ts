import type {
    OperationalAdaptiveProposal
} from "../../proposal/contracts/OperationalAdaptiveProposalContract";


import type {
    OperationalAdaptiveProposalGovernanceDecision
} from "../contracts/OperationalAdaptiveProposalGovernanceContract";



export class OperationalAdaptiveProposalGovernanceDecisionEngine {



    evaluate(

        proposal:OperationalAdaptiveProposal

    ):OperationalAdaptiveProposalGovernanceDecision {



        let decision:
            "ALLOW" |
            "REVIEW" |
            "REJECT" =
            "REJECT";


        let reason =
            "Adaptive proposal rejected";



        if(
            proposal.status ===
            "PROPOSED"
            &&
            proposal.confidence >= 0.90
        ){


            decision =
                "ALLOW";


            reason =
                "Adaptive proposal meets governance confidence threshold";


        }


        else if(
            proposal.status ===
            "PROPOSED"
            &&
            proposal.confidence >= 0.70
        ){


            decision =
                "REVIEW";


            reason =
                "Adaptive proposal requires governance review";


        }


        else if(
            proposal.status ===
            "REVIEW_REQUIRED"
        ){


            decision =
                "REVIEW";


            reason =
                "Adaptive proposal explicitly requires review";


        }



        return {


            decisionId:
                `${proposal.proposalId}-GOVERNANCE-001`,


            proposalId:
                proposal.proposalId,


            routeId:
                proposal.routeId,


            decision,


            confidence:
                proposal.confidence,


            reason,


            executionAuthorized:
                false


        };


    }


}

