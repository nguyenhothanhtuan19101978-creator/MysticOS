import {
    SpatialCommandCenterAdapter
} from "../SpatialCommandCenterAdapter";



export class SpatialSurfaceIntegrationTest {


    run(){


        const adapter =
            new SpatialCommandCenterAdapter();



        const surface =
            adapter.project(

                [
                    "LIVING_WORLD",
                    "CONSTITUTION_WORLD",
                    "MACHINE_WORLD"
                ]

            );



        return {


            active:
                surface.active,


            worlds:
                surface.worlds.length === 3


        };


    }

}