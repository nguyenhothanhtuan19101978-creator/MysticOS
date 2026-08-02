/**
 * MysticOS Runtime Healing Decision Service v1.0
 *
 * Role:
 * - Convert healing intelligence into decision
 * - Control automatic healing confidence
 */


import type {
    RuntimeHealingPattern
} from "./RuntimeHealingPatternAnalyzer";




export type RuntimeHealingDecision =
    | "AUTO_HEAL"
    | "REVIEW_REQUIRED"
    | "BLOCK";





export interface RuntimeHealingDecisionResult {


    decision:
        RuntimeHealingDecision;


    confidence:
        string;


    reason:
        string;


    pattern:
        string;


}







export class RuntimeHealingDecisionService {





    decide(
        pattern: RuntimeHealingPattern
    ):
    RuntimeHealingDecisionResult {



        let decision:
            RuntimeHealingDecision =
                "BLOCK";



        let reason =
            "";






        if(
            pattern.successRate >= 80
            &&
            pattern.confidence === "HIGH"
        ){

            decision =
                "AUTO_HEAL";


            reason =
                "Healing pattern proven reliable.";

        }






        else if(
            pattern.successRate >= 50
        ){

            decision =
                "REVIEW_REQUIRED";


            reason =
                "Healing requires intelligence review.";

        }






        else {


            decision =
                "BLOCK";


            reason =
                "Healing success rate too low.";

        }







        return {


            decision,


            confidence:
                pattern.confidence,


            reason,


            pattern:
                pattern.eventType


        };

    }



}