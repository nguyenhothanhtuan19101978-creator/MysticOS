// src/core/self-evolution/EvolutionAnalyzer.ts


import type {

    EvolutionMetric

}

from "./EvolutionMetric";





export class EvolutionAnalyzer {



analyze(

    metric:EvolutionMetric

){



    const evolutionScore =


        (

            metric.performance

            +

            metric.adaptability

            +

            metric.innovation

            +

            metric.stability

        )

        /

        4;





    return {


        civilizationId:

        metric.civilizationId,



        evolutionScore,



        state:

        evolutionScore >= 0.75

        ?

        "evolving"

        :

        "adapting"



    };



}



}