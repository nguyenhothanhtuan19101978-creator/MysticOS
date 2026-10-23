import type { FounderReviewRequest }
from "./FounderAssistanceReviewGateway";


export interface FounderDecisionPackage {

    reviewId:
        string;

    context:
        unknown[];

    status:
        "WAITING_FOR_FOUNDER";

    createdAt:
        number;
}



export class FounderAssistanceDecisionHandoff {



    handoff(

        request:
            FounderReviewRequest

    ): FounderDecisionPackage {


        return {

            reviewId:
                request.suggestionId,

            context:
                request.context,

            status:
                "WAITING_FOR_FOUNDER",

            createdAt:
                Date.now()
        };
    }
}
