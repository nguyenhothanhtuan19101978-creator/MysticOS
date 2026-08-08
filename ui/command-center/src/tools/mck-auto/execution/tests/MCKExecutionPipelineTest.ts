import {
    MCKExecutionPipeline
} from "../MCKExecutionPipeline";



export class MCKExecutionPipelineTest {


    run(){


        const pipeline =
            new MCKExecutionPipeline();



        const result =
            pipeline.execute(

                "MCK-AUTO-014.1",

                "Autonomous Execution Pipeline"

            );



        return {


            success:
                result.stage ===
                "COMPLETED",


            stage:
                result.stage

        };


    }

}