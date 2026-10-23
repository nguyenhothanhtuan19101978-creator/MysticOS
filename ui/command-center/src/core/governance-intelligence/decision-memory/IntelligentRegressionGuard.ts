import type {
    ArchitectureDecision
} from "./ArchitectureDecision";


import type {
    RegressionResult
} from "../../contracts";


import {
    regressionDecisionAdapter
} from "./RegressionDecisionAdapter";



export interface IntelligentRegressionResult {


    status:
        "PASS"
        |
        "BLOCK";


    reason:string;


}



export class IntelligentRegressionGuard {



    evaluate(
        regression:RegressionResult,
        decisions:ArchitectureDecision[],
        target:string
    ):
    IntelligentRegressionResult {



        if(
            regression.status === "PASS"
        ){

            return {

                status:"PASS",

                reason:
                    "Architecture regression guard passed"

            };

        }




        const decision =
            regressionDecisionAdapter.evaluate(
                decisions,
                target
            );



        if(
            decision.approved
        ){

            return {

                status:"PASS",

                reason:
                    decision.reason

            };

        }



        return {

            status:"BLOCK",

            reason:
                regression.reasons.join(
                    ", "
                )

        };


    }


}



export const intelligentRegressionGuard =
    new IntelligentRegressionGuard();

