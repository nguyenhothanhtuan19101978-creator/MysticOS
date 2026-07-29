import {

    governanceLearningRegistry

}
from "./GovernanceLearningRegistry";



import type {

    GovernanceLearningSignal

}
from "./GovernanceLearningSignal";





export class GovernanceLearningEngine {



    record(

        signal:GovernanceLearningSignal

    ):void {


        governanceLearningRegistry
            .register(
                signal
            );

    }





    analyze(

        decisionId:string

    ){


        const signals =

            governanceLearningRegistry
                .findByDecision(
                    decisionId
                );



        const learningScore =

            signals.length === 0

            ?

            0

            :

            signals.reduce(

                (
                    total,
                    signal
                ) =>

                    total + signal.weight,

                0

            )

            /

            signals.length;




        return {


            decisionId,


            learningScore,


            signalCount:
                signals.length,


            timestamp:
                Date.now()


        };


    }



}





export const governanceLearningEngine =
    new GovernanceLearningEngine();

