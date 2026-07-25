// src/core/learning/LearningMemory.ts


import type {

    LearningSignal

}

from "./LearningSignal";





export class LearningMemory {



    private records:

    LearningSignal[] = [];





    remember(

        signal:LearningSignal

    ){


        this.records.push(

            signal

        );


    }





    getHistory(){


        return this.records;


    }





    latest(){


        return this.records.at(-1);

    }



}





export const learningMemory =

new LearningMemory();