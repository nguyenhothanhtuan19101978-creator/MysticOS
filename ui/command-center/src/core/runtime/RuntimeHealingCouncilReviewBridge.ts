/**
 * MysticOS Runtime Healing Council Review Bridge v1.0
 *
 * Role:
 * - Receive healing recommendations
 * - Provide council review boundary
 * - Separate intelligence from authority
 * - No execution authority
 */


import type {

    RuntimeHealingRecommendation

}
from "./RuntimeHealingRecommendationEngine";





export type CouncilReviewDecision =

    | "APPROVE"
    | "REJECT"
    | "REQUEST_MORE_DATA";





export interface RuntimeHealingCouncilReview {


    component:string;


    action:string;


    decision:
        CouncilReviewDecision;


    reason:string;


    confidence:number;


}







export class RuntimeHealingCouncilReviewBridge {





    review(

        recommendation:
            RuntimeHealingRecommendation

    ):

    RuntimeHealingCouncilReview {



        if(

            recommendation.confidence < 0.5

        ){

            return {


                component:
                    recommendation.component,


                action:
                    recommendation.action,


                decision:
                    "REQUEST_MORE_DATA",


                reason:
                    "Confidence is insufficient for council approval.",


                confidence:
                    recommendation.confidence


            };

        }






        if(

            recommendation.recommendation ===

            "CONSIDER_REUSE_PATTERN"

        ){

            return {


                component:
                    recommendation.component,


                action:
                    recommendation.action,


                decision:
                    "APPROVE",


                reason:
                    "Pattern demonstrates stable healing history.",


                confidence:
                    recommendation.confidence


            };

        }






        return {


            component:
                recommendation.component,


            action:
                recommendation.action,


            decision:
                "REJECT",


            reason:
                "Recommendation does not meet review criteria.",


            confidence:
                recommendation.confidence


        };


    }


}





export const runtimeHealingCouncilReviewBridge =

    new RuntimeHealingCouncilReviewBridge();
    