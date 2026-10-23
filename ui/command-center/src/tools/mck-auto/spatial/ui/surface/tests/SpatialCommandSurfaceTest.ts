import { SpatialSurfaceAdapter }
from "../SpatialSurfaceAdapter";



export function runSpatialCommandSurfaceTest():

boolean {


    const adapter =
        new SpatialSurfaceAdapter();



    const surface =
        adapter.create(

            "command-center-spatial",

            "MysticOS Spatial Command Center",

            {

                success:
                    true,

                nodes: []

            }

        );



    return surface.active;

}