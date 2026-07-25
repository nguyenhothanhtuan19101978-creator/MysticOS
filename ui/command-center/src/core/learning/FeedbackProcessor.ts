// src/core/learning/FeedbackProcessor.ts


import type {

    ExecutionResult

}

from "../autonomy";



import {

    learningMemory

}

from "./LearningMemory";



import type {

    LearningSignal

}

from "./LearningSignal";





export class FeedbackProcessor {



    process(

        result:ExecutionResult

    ):LearningSignal {



        const signal:LearningSignal = {


            action:

            result.action,



            success:

            result.success,



            score:

            result.success ? 1 : 0,



            feedback:

            result.message,



            timestamp:

            Date.now()


        };





        learningMemory.remember(

            signal

        );



        return signal;


    }



}





export const feedbackProcessor =

new FeedbackProcessor();