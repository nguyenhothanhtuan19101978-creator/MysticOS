import type {
    ExecutionCommandContract,
    ExecutionCommandResult
} from "./ExecutionCommandContract";


import {
    ExecutionIntelligenceEngine
} from "../engine/ExecutionIntelligenceEngine";


import type {
    ExecutionTaskContract
} from "../contract/ExecutionTaskContract";



export class ExecutionCommandHandler {


    private readonly engine:
        ExecutionIntelligenceEngine;



    constructor(
        engine?: ExecutionIntelligenceEngine
    ) {

        this.engine =
            engine ??
            new ExecutionIntelligenceEngine();
    }



    execute(
        command: ExecutionCommandContract
    ): ExecutionCommandResult {


        try {


            switch(command.command) {


                case "EXECUTE_TASK": {


                    const task =
                        command.payload as ExecutionTaskContract;



                    const result =
                        this.engine.executeTask(task);



                    return {


                        success: true,


                        commandId:
                            command.commandId,


                        result,


                        timestamp:
                            Date.now()
                    };
                }



                case "GET_EXECUTION_STATE": {


                    return {


                        success: true,


                        commandId:
                            command.commandId,


                        result:
                            this.engine.getExecutionState(),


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
                            "Unsupported execution command",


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