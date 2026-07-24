// src/core/autonomous-civilization/CivilizationAnalyzer.ts


import type {

    CivilizationState

}

from "./CivilizationState";





export class CivilizationAnalyzer {



analyze(

    state:CivilizationState

){



    const health =


        (

            state.agents

            +

            state.resources

            +

            state.knowledge

            +

            state.growth

            +

            state.stability

        )

        /

        5;





    return {


        civilizationId:

        state.id,



        health,



        status:

        health >= 0.7

        ?

        "thriving"

        :

        "needs-evolution"



    };



}



}