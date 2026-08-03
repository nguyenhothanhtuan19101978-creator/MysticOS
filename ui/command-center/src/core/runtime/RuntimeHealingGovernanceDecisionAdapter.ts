/**
 * MysticOS Runtime Healing Governance Decision Adapter v1.0
 *
 * Role:
 * - Convert Council Review result into Governance Decision
 * - Preserve authority boundary
 * - No execution authority
 * - No healing mutation
 */



import type {

    RuntimeHealingCouncilReview

}
from "./RuntimeHealingCouncilReviewBridge";






export type RuntimeHealingGovernanceStatus =

    | "APPROVED"
    | "REJECTED"
    | "PENDING";








export interface RuntimeHealingGovernanceDecision {


    component:string;


    action:string;


    status:
        RuntimeHealingGovernanceStatus;


    authority:string;


    executable:boolean;


    reason:string;


    confidence:number;


}









export class RuntimeHealingGovernanceDecisionAdapter {





    adapt(

        review:

            RuntimeHealingCouncilReview

    ):

    RuntimeHealingGovernanceDecision {





        if(

            review.decision === "APPROVE"

        ){

            return {


                component:

                    review.component,


                action:

                    review.action,


                status:

                    "APPROVED",


                authority:

                    "COUNCIL",


                executable:

                    false,


                reason:

                    review.reason,


                confidence:

                    review.confidence


            };

        }







        if(

            review.decision === "REJECT"

        ){

            return {


                component:

                    review.component,


                action:

                    review.action,


                status:

                    "REJECTED",


                authority:

                    "COUNCIL",


                executable:

                    false,


                reason:

                    review.reason,


                confidence:

                    review.confidence


            };

        }







        return {


            component:

                review.component,


            action:

                review.action,


            status:

                "PENDING",


            authority:

                "COUNCIL",


            executable:

                false,


            reason:

                review.reason,


            confidence:

                review.confidence


        };


    }



}








export const runtimeHealingGovernanceDecisionAdapter =

    new RuntimeHealingGovernanceDecisionAdapter();