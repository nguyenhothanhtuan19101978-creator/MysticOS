// src/core/learning/ExperienceAnalyzer.ts


import {

    learningMemory

}

from "./LearningMemory";



export interface ExperienceSummary {


    total:number;


    successRate:number;


}



export class ExperienceAnalyzer {



    analyze(

        action?:string

    ):ExperienceSummary {



        const history =

        learningMemory.getHistory();



        const filtered = action

            ? history.filter(

                item => item.action === action

            )

            : history;





        const total =

        filtered.length;





        const success =

        filtered.filter(

            item => item.success

        ).length;





        return {


            total,


            successRate:

            total === 0

            ? 0

            :

            success / total



        };


    }



}





export const experienceAnalyzer =

new ExperienceAnalyzer();