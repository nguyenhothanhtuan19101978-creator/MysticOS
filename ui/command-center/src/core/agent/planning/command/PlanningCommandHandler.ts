import type {
    PlanningCommandContract,
    PlanningCommandResult
} from "./PlanningCommandContract";


import {
    PlanningIntelligenceEngine
} from "../engine/PlanningIntelligenceEngine";


import type {
    PlanningGoalContract
} from "../contract/PlanningGoalContract";


export class PlanningCommandHandler {

    private readonly engine: PlanningIntelligenceEngine;


    constructor(
        engine?: PlanningIntelligenceEngine
    ) {

        this.engine =
            engine ??
            new PlanningIntelligenceEngine();
    }



    execute(
        command: PlanningCommandContract
    ): PlanningCommandResult {


        try {


            switch (command.command) {


                case "CREATE_PLAN": {


                    const goal =
                        command.payload as PlanningGoalContract;


                    const plan =
                        this.engine.createPlan(goal);



                    return {

                        success: true,

                        commandId:
                            command.commandId,

                        result:
                            plan,

                        timestamp:
                            Date.now()
                    };
                }



                case "EVALUATE_PLAN": {


                    return {

                        success: true,

                        commandId:
                            command.commandId,

                        result:
                            this.engine.getPlanningState(),

                        timestamp:
                            Date.now()
                    };
                }



                default:


                    return {

                        success: false,

                        commandId:
                            command.commandId,

                        error:
                            "Unsupported planning command",

                        timestamp:
                            Date.now()
                    };
            }


        } catch(error) {


            return {

                success: false,

                commandId:
                    command.commandId,

                error:
                    String(error),

                timestamp:
                    Date.now()
            };
        }
    }
}