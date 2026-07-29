import {

    reflectionRegistry

}

from "./ReflectionRegistry";



import type {

    GovernanceReflection

}

from "./GovernanceReflection";





export class ReflectionEngine {



    reflect(

        reflection:GovernanceReflection

    ):void {


        reflectionRegistry
            .register(
                reflection
            );

    }





    summarize(

        decisionId:string

    ){



        const reflections =

            reflectionRegistry
                .findByDecision(
                    decisionId
                );



        const confidence =

            reflections.length === 0

            ?

            0

            :

            reflections.reduce(

                (
                    total,
                    item
                ) =>

                    total + item.confidence,

                0

            )

            /

            reflections.length;




        return {


            decisionId,


            reflectionCount:
                reflections.length,


            confidence,


            insights:

                reflections.map(

                    item =>
                        item.insight

                ),


            timestamp:
                Date.now()


        };


    }



}





export const reflectionEngine =
    new ReflectionEngine();

