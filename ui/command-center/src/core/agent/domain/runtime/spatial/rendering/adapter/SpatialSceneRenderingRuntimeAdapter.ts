/**
 * MCK-SPACE-004.2
 *
 * Spatial Scene Rendering Runtime Adapter
 */


import type {
    SpatialSceneRenderingRuntimeContract
}
from "./SpatialSceneRenderingRuntimeContract";



export interface SpatialSceneInput {


    sceneId:
        string;



    entities:
        number;

}



export class SpatialSceneRenderingRuntimeAdapter {


    private readonly scene:
        SpatialSceneInput;



    constructor(
        scene:
            SpatialSceneInput
    ) {

        this.scene =
            scene;

    }



    materialize():
        SpatialSceneRenderingRuntimeContract {


        return {

            runtimeId:
                "spatial-rendering-runtime",


            sceneId:
                this.scene.sceneId,


            state:
                "ready",


            entityCount:
                this.scene.entities,


            renderable:
                true

        };

    }

}