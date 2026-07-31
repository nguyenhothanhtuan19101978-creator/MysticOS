import type {

    RuntimeActionEvent

}
from "./RuntimeActionEventTypes";



import type {

    RuntimeExecutionResult

}
from "./RuntimeExecutionResultTypes";





export class RuntimeExecutionAdapter {



    execute(

        event:RuntimeActionEvent

    ):RuntimeExecutionResult {



        return {


            id:

                crypto.randomUUID(),


            actionEvent:

                event,


            status:

                "ACCEPTED",


            message:

                "Runtime execution request accepted",


            executedAt:

                Date.now()


        };


    }


}





export const runtimeExecutionAdapter =

    new RuntimeExecutionAdapter();
