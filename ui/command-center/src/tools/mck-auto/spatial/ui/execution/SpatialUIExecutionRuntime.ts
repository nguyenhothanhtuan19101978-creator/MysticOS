import type {
    SpatialUIExecutionCommand
}
from "./SpatialUIExecutionCommand";


import type {
    SpatialUIExecutionState
}
from "./SpatialUIExecutionState";



export class SpatialUIExecutionRuntime {



    execute(

        command:
            SpatialUIExecutionCommand

    ):
        SpatialUIExecutionState {



        return {


            executionId:
                command.executionId,


            status:
                "COMPLETED",


            message:
                `Executed ${command.action.type}`,


            timestamp:
                Date.now()

        };

    }

}