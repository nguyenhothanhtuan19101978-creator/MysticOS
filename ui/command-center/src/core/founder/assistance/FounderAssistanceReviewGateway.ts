import type { PreparedAssistanceContext }
from "./FounderAssistancePreparationLayer";


export interface FounderReviewRequest {

    suggestionId:
        string;

    context:
        unknown[];

    createdAt:
        number;
}



export class FounderAssistanceReviewGateway {



    submit(

        prepared:
            PreparedAssistanceContext

    ): FounderReviewRequest {


        return {

            suggestionId:
                prepared.suggestionId,

            context:
                prepared.resources,

            createdAt:
                Date.now()
        };
    }
}
