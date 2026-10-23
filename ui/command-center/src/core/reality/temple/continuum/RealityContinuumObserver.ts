import type {
    RealityContinuumState
}
from "./RealityContinuumState";


export class RealityContinuumObserver {


    observe(
        templeCycles:number,
        runtimeCycles:number
    ):RealityContinuumState {


        return {

            id:
                crypto.randomUUID(),


            awareness:
                "OBSERVING",


            templeCycleCount:
                templeCycles,


            runtimeCycleCount:
                runtimeCycles,


            timestamp:
                Date.now()

        };

    }


}
