// src/core/learning/LearningAdvisor.ts


import {

    experienceAnalyzer

}

from "./ExperienceAnalyzer";





export interface LearningAdvice {


    confidence:number;


    recommendation:string;


}





export class LearningAdvisor {



    advise(

        action:string

    ):LearningAdvice {



        const experience =

        experienceAnalyzer.analyze(

            action

        );





        if(

            experience.total === 0

        ){


            return {


                confidence:0.5,


                recommendation:

                "No previous experience"

            };


        }





        return {


            confidence:

            experience.successRate,



            recommendation:

            experience.successRate > 0.7

            ?

            "Repeat successful strategy"

            :

            "Review previous outcome"



        };


    }



}





export const learningAdvisor =

new LearningAdvisor();