export interface CouncilCheckpoint {

    id: string;

    name: string;

    status: string;

    metadata?: unknown;

    timestamp: number;

}


export class CouncilCheckpointManager {


    private checkpoints:
        CouncilCheckpoint[] = [];



    save(
        checkpoint: CouncilCheckpoint
    ) {

        this.checkpoints.push(
            checkpoint
        );

    }



    all() {

        return this.checkpoints;

    }



    latest() {

        return this.checkpoints[
            this.checkpoints.length - 1
        ];

    }



    find(
        id: string
    ) {

        return this.checkpoints.find(
            checkpoint =>
                checkpoint.id === id
        );

    }


}
