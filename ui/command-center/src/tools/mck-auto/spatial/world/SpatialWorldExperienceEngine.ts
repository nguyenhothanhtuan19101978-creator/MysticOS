import type {
    SpatialWorld
}
from "./SpatialWorld";


import type {
    SpatialExperienceContext
}
from "./SpatialExperienceContext";



export class SpatialWorldExperienceEngine {



    present(

        world:
            SpatialWorld,

        context:
            SpatialExperienceContext

    ) {


        return {


            world:

                world.name,


            scene:

                context.sceneId,


            focus:

                context.focus,


            mode:

                context.visibility


        };


    }


}