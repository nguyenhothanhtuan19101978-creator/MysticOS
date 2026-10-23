// src/core/cognition/DecisionModel.ts


import type {
    ReasoningResult
} from "./ReasoningCore";





/**
 * Decision Priority
 */
export type DecisionPriority =

    | "LOW"
    | "MEDIUM"
    | "HIGH"
    | "CRITICAL";







/**
 * MysticOS Decision Model
 */
export interface DecisionModel {



    id:string;



    action:string;



    reason:string;



    priority:DecisionPriority;



    confidence:number;



    createdAt:number;



}







/**
 * Decision Intelligence Engine
 */
export class DecisionEngine {



    id =
        "decision-engine";







    decide(

        reasoning:ReasoningResult

    ):

    DecisionModel {



        return {


            id:

                crypto.randomUUID(),



            action:

                this.createAction(
                    reasoning
                ),



            reason:

                reasoning.conclusion,



            priority:

                this.calculatePriority(
                    reasoning
                ),



            confidence:

                reasoning.confidence,



            createdAt:

                Date.now()


        };


    }







    private createAction(

        reasoning:ReasoningResult

    ):

    string {



        return (

            "Execute next step based on: "

            +

            reasoning.conclusion

        );


    }







    private calculatePriority(

        reasoning:ReasoningResult

    ):

    DecisionPriority {



        if(
            reasoning.confidence >= 80
        ){

            return "HIGH";

        }



        if(
            reasoning.confidence >= 40
        ){

            return "MEDIUM";

        }



        return "LOW";


    }



}