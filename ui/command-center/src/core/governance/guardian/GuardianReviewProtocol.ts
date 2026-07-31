import type {

    GuardianReviewRequest,

    GuardianReviewResult

}
from "./GuardianReviewTypes";



export class GuardianReviewProtocol {



    evaluate(

        request:GuardianReviewRequest

    ):GuardianReviewResult {



        const risk =

            request.evidence &&
            request.evidence.length > 0

                ? "LOW"

                : "MEDIUM";



        return {


            requestId:
                request.id,


            risk,


            recommendation:
                risk === "LOW"

                    ? "APPROVE"

                    : "REQUEST_REVIEW",



            reason:
                "Guardian assessment completed",



            evidence:
                request.evidence ?? [],



            timestamp:
                Date.now()


        };


    }


}



export const guardianReviewProtocol =

    new GuardianReviewProtocol();
