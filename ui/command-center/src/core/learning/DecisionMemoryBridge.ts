// src/core/learning/DecisionMemoryBridge.ts


import {

    learningAdvisor

}

from "./LearningAdvisor";





export class DecisionMemoryBridge {



    evaluate(

        action:string

    ){


        return learningAdvisor.advise(

            action

        );


    }



}





export const decisionMemoryBridge =

new DecisionMemoryBridge();