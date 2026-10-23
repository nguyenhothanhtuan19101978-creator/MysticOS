import type {

    AutomationCheckpoint

}

from "./AutomationCheckpoint";





export class CheckpointManager {



    private checkpoints:

        AutomationCheckpoint[] = [];





    save(

        checkpoint:AutomationCheckpoint

    ){


        this.checkpoints.push(

            checkpoint

        );


    }





    getAll(){

        return this.checkpoints;

    }



}





export const checkpointManager =

    new CheckpointManager();

