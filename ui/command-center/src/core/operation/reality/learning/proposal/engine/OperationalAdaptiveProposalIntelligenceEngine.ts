import type {
    OperationalAdaptiveInsight
} from "../../adaptive/contracts/OperationalAdaptiveIntelligenceContract";


import type {
    OperationalAdaptiveProposal
} from "../contracts/OperationalAdaptiveProposalContract";



export class OperationalAdaptiveProposalIntelligenceEngine {



    propose(

        insight:OperationalAdaptiveInsight

    ):OperationalAdaptiveProposal {



        let proposedChange =
            "No operational change proposed";


        let status:
            "PROPOSED" |
            "REVIEW_REQUIRED" =
            "REVIEW_REQUIRED";



        if(
            insight.adaptationType ===
            "PATTERN_REINFORCEMENT"
        ){


            proposedChange =
                "Reinforce the observed operational route pattern";


            status =
                "PROPOSED";


        }


        else if(
            insight.adaptationType ===
            "KNOWLEDGE_UPDATE"
        ){


            proposedChange =
                "Update operational knowledge for the route";


            status =
                "PROPOSED";


        }



        return {


            proposalId:
                `${insight.routeId}-ADAPTIVE-PROPOSAL-001`,


            routeId:
                insight.routeId,


            adaptationType:
                insight.adaptationType,


            proposedChange,


            confidence:
                insight.confidence,


            reason:
                insight.reason,


            status


        };


    }


}

