import type { SpatialRenderContext }
from "./SpatialRenderContext";


import type { SpatialRenderResult }
from "./SpatialRenderResult";



export class SpatialRenderer {


    render(
        context:
            SpatialRenderContext

    ):
        SpatialRenderResult {


        const nodes =
            context.world.scenes.flatMap(
                scene =>

                    scene.components.map(
                        component => ({

                            id:
                                component.id,


                            type:
                                component.type,


                            position:
                                component.position

                        })

                    )

            );



        return {


            success:
                true,


            nodes

        };

    }

}