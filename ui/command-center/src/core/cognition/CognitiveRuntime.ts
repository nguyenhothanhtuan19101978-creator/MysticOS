// src/core/cognition/CognitiveRuntime.ts


import {
    ReasoningCore
} from "./ReasoningCore";



import {
    DecisionEngine
} from "./DecisionModel";



import type {
    CognitiveContext
} from "./CognitiveContext";



import type {
    ReasoningResult
} from "./ReasoningCore";



import type {
    DecisionModel
} from "./DecisionModel";







/**
 * MysticOS Cognitive Runtime
 *
 * Coordinates reasoning
 * and decision intelligence.
 */
export class CognitiveRuntime {



    id =
        "cognitive-runtime";



    private reasoning:

        ReasoningCore;



    private decision:

        DecisionEngine;



    private running:

        boolean = false;







    constructor(){


        this.reasoning =
            new ReasoningCore();



        this.decision =
            new DecisionEngine();

    }







    async initialize():

    Promise<void>{


        console.log(
            "[CognitiveRuntime] initialized"
        );

    }







    async start():

    Promise<void>{


        this.running = true;


        console.log(
            "[CognitiveRuntime] ONLINE"
        );

    }







    async stop():

    Promise<void>{


        this.running = false;


        console.log(
            "[CognitiveRuntime] stopped"
        );

    }







    async dispose():

    Promise<void>{


        this.running = false;


        console.log(
            "[CognitiveRuntime] disposed"
        );

    }







    think(

        context:CognitiveContext

    ):


    {
        reasoning:ReasoningResult;

        decision:DecisionModel;

    } {



        if(!this.running){

            throw new Error(

                "CognitiveRuntime is not running"

            );

        }






        const reasoning =

            this.reasoning.reason(
                context
            );





        const decision =

            this.decision.decide(
                reasoning
            );






        return {


            reasoning,


            decision


        };


    }



}