// src/core/autonomy/AutonomousLoop.ts


import {

    runtimeEventStream

}

from "../events";



import {

    eventAnalyzer,

    decisionEngine,

    actionPlanner

}

from "./";





export class AutonomousLoop {



    private started = false;




    start(){



        if(this.started){

            return;

        }



        this.started = true;



        console.log(

            "🧠 Autonomous Loop Started"

        );



        runtimeEventStream.subscribe(

            event => {



                const analysis =

                eventAnalyzer.analyze(

                    event

                );



                const decision =

                decisionEngine.decide(

                    analysis

                );



                const action =

                actionPlanner.plan(

                    decision

                );



                console.log(

                    "Autonomous Action:",

                    action

                );



            }

        );


    }




    stop(){


        this.started = false;


    }


}




export const autonomousLoop =

new AutonomousLoop();