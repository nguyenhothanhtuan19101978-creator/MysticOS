export type CouncilLifecycleState =

    | "INIT"
    | "ACTIVE"
    | "SUSPENDED"
    | "SHUTDOWN";



export interface CouncilLifecycleSnapshot {

    state: CouncilLifecycleState;

    timestamp: number;

}



export class CouncilLifecycleManager {


    private state:
        CouncilLifecycleState;



    private timestamp:
        number;



    constructor() {

        this.state = "INIT";

        this.timestamp = Date.now();

    }



    transition(
        next:
            CouncilLifecycleState
    ) {

        this.state = next;

        this.timestamp = Date.now();

    }



    snapshot():

        CouncilLifecycleSnapshot {

        return {

            state:
                this.state,

            timestamp:
                this.timestamp

        };

    }


}
