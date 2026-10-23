import type {
    MCKExecutionBridgeRequest,
    MCKExecutionBridgeResult
} from "./MCKAgentExecutionBridgeContract";


import {
    MCKExecutionPipeline
} from "../../execution/MCKExecutionPipeline";



export class MCKAgentExecutionBridge {


    private readonly pipeline:
        MCKExecutionPipeline;



    constructor(){

        this.pipeline =
            new MCKExecutionPipeline();

    }



    execute(
        request:
            MCKExecutionBridgeRequest
    ):
        MCKExecutionBridgeResult {



        const execution =
            this.pipeline.execute(

                request.mckId,

                request.step

            );



        return {


            accepted:
                true,


            executed:
                !!execution,


            mckId:
                request.mckId,


            step:
                request.step,


            evidenceId:
                `AUTO-EVIDENCE-${Date.now()}`,


            timestamp:
                Date.now()


        };

    }

}