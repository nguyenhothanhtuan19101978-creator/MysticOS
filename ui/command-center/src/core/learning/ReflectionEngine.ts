// src/core/learning/ReflectionEngine.ts


import type {

    Experience

}

from "./Experience";





export class ReflectionEngine {



analyze(

    experiences:Experience[]

){



    if(

        experiences.length === 0

    ){

        return {

            successRate:0,

            insight:null

        };

    }





    const success =

        experiences.filter(

            e => e.success

        ).length;





    return {


        successRate:

            success /

            experiences.length,



        insight:

            success >

            experiences.length / 2

            ?

            "behavior-effective"

            :

            "behavior-needs-improvement"


    };



}



}