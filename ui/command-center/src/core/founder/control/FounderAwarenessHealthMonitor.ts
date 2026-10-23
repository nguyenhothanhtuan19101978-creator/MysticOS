import type {
    FounderAwarenessLifecycleState
}
from "./FounderAwarenessLifecycleManager";


export interface AwarenessHealthStatus {

    state:
        FounderAwarenessLifecycleState;

    healthy:
        boolean;

    timestamp:
        number;
}



export class FounderAwarenessHealthMonitor {



    check(
        state: FounderAwarenessLifecycleState
    ): AwarenessHealthStatus {


        return {

            state,

            healthy:
                state !== "DEGRADED",

            timestamp:
                Date.now()
        };
    }
}
