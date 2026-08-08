import {
    SpatialSurfaceState
} from "./SpatialSurfaceState";


import type {
    SpatialSurfaceContract
} from "./SpatialSurfaceContract";



export class SpatialCommandCenterAdapter {


    private readonly state:
        SpatialSurfaceState;



    constructor(){

        this.state =
            new SpatialSurfaceState();

    }



    project(
        worlds:
            string[]
    ):
        SpatialSurfaceContract {


        return this.state.create(
            worlds
        );

    }

}