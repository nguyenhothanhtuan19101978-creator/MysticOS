import type {

    SelfDevelopmentCommandContract

} from "./SelfDevelopmentCommandContract";


import {

    AutonomousImprovementLoopEngine

} from "../loop/AutonomousImprovementLoopEngine";

type ImprovementLoopStage = Parameters<AutonomousImprovementLoopEngine["transition"]>[0];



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



            case "TRANSITION": {
                const requestedStage = command.payload?.stage;
                const validStages: readonly ImprovementLoopStage[] = [
                    "OBSERVE",
                    "ANALYZE",
                    "PLAN",
                    "EXECUTE",
                    "LEARN"
                ];

                const stage: ImprovementLoopStage =
                    typeof requestedStage === "string" &&
                    validStages.includes(requestedStage as ImprovementLoopStage)
                        ? requestedStage as ImprovementLoopStage
                        : "OBSERVE";

                return this.engine.transition(stage);
            }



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
