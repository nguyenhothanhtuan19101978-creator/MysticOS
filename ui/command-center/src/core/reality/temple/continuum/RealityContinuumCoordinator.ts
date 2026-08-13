import {
    RealityContinuumObserver
}
from "./RealityContinuumObserver";


import {
    RealityContinuumMemory
}
from "./RealityContinuumMemory";


export class RealityContinuumCoordinator {


    private observer =
        new RealityContinuumObserver();


    private memory =
        new RealityContinuumMemory();



    synchronize(
        templeCycles:number,
        runtimeCycles:number
    ){


        const state =
            this.observer.observe(
                templeCycles,
                runtimeCycles
            );


        this.memory.remember(
            state
        );


        return state;

    }



    history(){

        return this.memory.all();

    }


}


export const realityContinuumCoordinator =
    new RealityContinuumCoordinator();

