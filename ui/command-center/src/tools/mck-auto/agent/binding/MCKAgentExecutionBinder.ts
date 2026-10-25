import type {

    MCKAgentExecutionRequest,

    MCKAgentExecutionBindingResult

} from "./MCKAgentExecutionBindingContract";


import {

    MCKExecutionPipeline

} from "../../execution/MCKExecutionPipeline";



export class MCKAgentExecutionBinder {



    private readonly pipeline:
        MCKExecutionPipeline;



    constructor(){


        this.pipeline =
            new MCKExecutionPipeline();

    }




    execute(

        request:
            MCKAgentExecutionRequest

    ):
        MCKAgentExecutionBindingResult {



        const execution =
            this.pipeline.execute(

                request.step,

                request.mckId

            );



        return {


            executed:
                true,


            executionId:
                execution.id,


            status:
                "SUCCESS",


            timestamp:
                Date.now()

        };

    }

}