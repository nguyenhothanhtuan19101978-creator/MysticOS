import type {

    EvolutionRoadmap

}

from "./EvolutionRoadmap";





export class EvolutionPlanner {



    create(


        title:string,


        steps:string[],


        duration:number


    ):

    EvolutionRoadmap {



        return {



            id:

                crypto.randomUUID(),



            title,



            steps,



            duration,



            confidence:

                steps.length > 0

                ?

                0.8

                :

                0.3,



            timestamp:

                Date.now()



        };



    }



}





export const evolutionPlanner =

    new EvolutionPlanner();

