// src/core/intelligence/adaptive/IntelligenceFeedbackLoop.ts


import {

    AdaptiveInsightProcessor

} from "./AdaptiveInsightProcessor";



import type {

    AdaptiveResponse

} from "./AdaptiveInsightProcessor";



import type {

    LearningSignal

} from "../learning/LearningSignal";







export class IntelligenceFeedbackLoop {



    private processor:
        AdaptiveInsightProcessor;



    private responses:
        AdaptiveResponse[] = [];







    constructor(){


        this.processor =
            new AdaptiveInsightProcessor();


    }








    evaluate(

        signal:LearningSignal

    ):AdaptiveResponse {



        const response =

            this.processor.process(
                signal
            );



        this.responses.push(
            response
        );



        if(
            this.responses.length > 200
        ){

            this.responses.shift();

        }



        return response;


    }








    latest(

        count:number = 20

    ):



    AdaptiveResponse[] {


        return this.responses.slice(
            -count
        );


    }



}