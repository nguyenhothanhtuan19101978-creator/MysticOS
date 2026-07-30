export type FounderAwarenessLifecycleState =

    | "INIT"

    | "ACTIVE"

    | "SYNCING"

    | "READY"

    | "DEGRADED";



export class FounderAwarenessLifecycleManager {



    private state:
        FounderAwarenessLifecycleState =
        "INIT";



    getState():
        FounderAwarenessLifecycleState {

        return this.state;
    }



    transition(
        state: FounderAwarenessLifecycleState
    ): void {

        this.state =
            state;
    }
}
