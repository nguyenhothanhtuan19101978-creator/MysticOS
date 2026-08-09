import type { SpatialRenderResult }
from "../renderer/SpatialRenderResult";


import type { SpatialCommandSurface }
from "./SpatialCommandSurface";



export class SpatialSurfaceAdapter {


    create(

        id:
            string,

        name:
            string,

        render:
            SpatialRenderResult

    ):
        SpatialCommandSurface {


        return {


            id,

            name,

            render,

            active:
                true

        };

    }

}