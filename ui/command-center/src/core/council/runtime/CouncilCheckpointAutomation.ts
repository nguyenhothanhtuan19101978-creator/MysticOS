export interface CouncilCheckpointRecord {

    id: string;

    source: string;

    status: string;

    timestamp: number;

}



export class CouncilCheckpointAutomation {


    private checkpoints:
        CouncilCheckpointRecord[] = [];



    record(
        checkpoint:
            CouncilCheckpointRecord
    ) {

        this.checkpoints.push(
            checkpoint
        );

    }



    latest() {

        return this.checkpoints[
            this.checkpoints.length - 1
        ];

    }



    history() {

        return this.checkpoints;

    }


}
