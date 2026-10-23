/**
 * MysticOS Runtime Healing Constitution Decision Boundary v1.0
 *
 * Role:
 * - Preserve governance decision boundary
 * - Convert council visibility into decision state
 * - No authority
 */



import type {

    CouncilObservationView

}
from "./RuntimeHealingConstitutionCouncilReviewVisibilityAdapter";







export type ConstitutionDecisionState =

    | "APPROVED"
    | "REJECTED"
    | "PENDING";







export interface ConstitutionDecisionBoundaryResult {


    evidenceId:string;


    decision:ConstitutionDecisionState;


    authority:string;


    executable:boolean;


    reason:string;


}








export class RuntimeHealingConstitutionDecisionBoundary {







    evaluate(

        observation:

            CouncilObservationView

    ):

    ConstitutionDecisionBoundaryResult {







        if(

            observation.reviewRequired

        ){

            return {


                evidenceId:

                    observation.evidenceId,


                decision:

                    "PENDING",


                authority:

                    "COUNCIL_REQUIRED",


                executable:

                    false,


                reason:

                    "Awaiting council governance decision."

            };

        }







        return {


            evidenceId:

                observation.evidenceId,


            decision:

                "PENDING",


            authority:

                "NONE",


            executable:

                false,


            reason:

                "No governance authority available."

        };



    }





}







export const runtimeHealingConstitutionDecisionBoundary =

    new RuntimeHealingConstitutionDecisionBoundary();