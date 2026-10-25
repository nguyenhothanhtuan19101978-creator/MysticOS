import type {
    MCKExecutionStage
} from "./MCKExecutionContract";



export class MCKExecutionState {


    private stage:
        MCKExecutionStage =
            "PLANNED";



    transition(
        stage:
            MCKExecutionStage
    ):

    void {

        this.stage =
            stage;

    }



    current():

    MCKExecutionStage {

        return this.stage;

    }

}