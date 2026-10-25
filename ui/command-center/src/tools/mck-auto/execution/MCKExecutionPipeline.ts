import {
    MCKExecutionState
} from "./MCKExecutionState";


import type {
    MCKExecutionContract
} from "./MCKExecutionContract";



export class MCKExecutionPipeline {


    private readonly state:
        MCKExecutionState;



    constructor(){

        this.state =
            new MCKExecutionState();

    }



    execute(
        id:
            string,

        name:
            string

    ):
        MCKExecutionContract {


        this.state.transition(
            "EXECUTING"
        );


        this.state.transition(
            "VALIDATING"
        );


        this.state.transition(
            "COMPLETED"
        );



        return {


            id,


            name,


            stage:
                this.state.current(),


            timestamp:
                Date.now()

        };


    }

}