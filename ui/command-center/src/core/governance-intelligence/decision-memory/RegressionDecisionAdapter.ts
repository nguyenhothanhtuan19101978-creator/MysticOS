import type {
    ArchitectureDecision
} from "./ArchitectureDecision";


import {
    architectureDecisionMatcher
} from "./DecisionMatcher";


export interface RegressionDecisionResult {


    approved:boolean;


    reason:string;


    matchedDecision?:
        ArchitectureDecision;


}



export class RegressionDecisionAdapter {



    evaluate(
        decisions: ArchitectureDecision[],
        target:string
    ):
        RegressionDecisionResult {


        const decision =
            architectureDecisionMatcher.match(
                decisions,
                target
            );


        if(decision){


            return {

                approved:true,

                reason:
                    "Approved architecture decision matched",

                matchedDecision:
                    decision

            };

        }



        return {

            approved:false,

            reason:
                "No approved architecture decision found"

        };


    }


}



export const regressionDecisionAdapter =
    new RegressionDecisionAdapter();

