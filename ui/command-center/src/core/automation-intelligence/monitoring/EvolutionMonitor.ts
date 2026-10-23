import type {

    EvolutionMonitoring

}

from "./EvolutionMonitoring";





export class EvolutionMonitor {



    analyze(


        executionId:string,


        progress:number,


        expected:number


    ):

    EvolutionMonitoring {



        const deviation =

            expected - progress;



        const healthScore =

            Math.max(

                0,

                1 - Math.abs(deviation)

            );



        return {



            executionId,



            progress,



            healthScore,



            deviation,



            status:

                healthScore >= 0.7

                ?

                "Evolution healthy"

                :

                "Evolution requires adjustment",



            timestamp:

                Date.now()



        };


    }



}





export const evolutionMonitor =

    new EvolutionMonitor();

