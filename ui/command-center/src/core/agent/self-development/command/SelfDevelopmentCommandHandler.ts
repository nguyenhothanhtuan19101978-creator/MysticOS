import type {

    SelfDevelopmentCommandContract

} from "./SelfDevelopmentCommandContract";


import {

    AutonomousImprovementLoopEngine

} from "../loop/AutonomousImprovementLoopEngine";



export class SelfDevelopmentCommandHandler {



    private readonly engine:

        AutonomousImprovementLoopEngine;



    constructor(

        engine?:

            AutonomousImprovementLoopEngine

    ) {


        this.engine =

            engine ??

            new AutonomousImprovementLoopEngine();

    }



    execute(

        command:

            SelfDevelopmentCommandContract

    ): unknown {



        switch(command.type) {


            case "STATUS":

                return {


                    stage:

                        this.engine.getCurrentStage()

                };



            case "START":

                return this.engine.start(

                    String(

                        command.payload?.objective ??

                        "Autonomous improvement"

                    )

                );



            case "TRANSITION":

                return this.engine.transition(

                    String(

                        command.payload?.stage ??

                        "OBSERVE"

                    ) as any

                );



            case "LEARNING":

                return {


                    message:

                        "Learning feedback requested"

                };



            default:

                return null;

        }

    }

}