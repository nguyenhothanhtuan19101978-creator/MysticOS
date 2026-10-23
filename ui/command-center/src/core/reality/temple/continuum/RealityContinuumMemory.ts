import type {
    RealityContinuumState
}
from "./RealityContinuumState";


export class RealityContinuumMemory {


    private history:
        RealityContinuumState[] = [];


    remember(
        state:RealityContinuumState
    ){

        this.history.push(
            state
        );

    }


    all(){

        return [
            ...this.history
        ];

    }


}
