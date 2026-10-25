import { SpatialRenderer }
from "../SpatialRenderer";


export function runSpatialRendererTest():

boolean {


    const renderer =
        new SpatialRenderer();



    const result =
        renderer.render({

            world: {

                id:
                    "mysticos-world",


                name:
                    "MysticOS Spatial World",


                scenes: [],


                activeScene:
                    null

            },


            rendererVersion:
                "0.1",


            timestamp:
                Date.now()

        });



    return result.success;

}