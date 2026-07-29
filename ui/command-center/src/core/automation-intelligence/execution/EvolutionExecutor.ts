import type {

    EvolutionExecution

}

from "./EvolutionExecution";





export class EvolutionExecutor {



    start(


        roadmapId:string,


        totalSteps:number


    ):

    EvolutionExecution {



        return {



            id:

                crypto.randomUUID(),



            roadmapId,



            currentStep:

                0,



            totalSteps,



            progress:

                0,



            status:

                "Evolution execution started",



            timestamp:

                Date.now()



        };



    }



}





export const evolutionExecutor =

    new EvolutionExecutor();

