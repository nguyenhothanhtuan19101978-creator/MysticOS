/**
 * MCK-SPACE-007.1
 *
 * Spatial Scene Graph Provider
 */


import type {
SpatialSceneGraphContract,
SpatialSceneGraphNode
}
from "./SpatialSceneGraphContract";



export interface SpatialSceneGraphRequest {


    sceneId:
        string;



    nodes:
        string[];

}




export class SpatialSceneGraphProvider {



    private readonly request:
        SpatialSceneGraphRequest;



    constructor(
        request:
            SpatialSceneGraphRequest
    ){

        this.request =
            request;

    }



    provide():
        SpatialSceneGraphContract {



        const children:
            SpatialSceneGraphNode[] =
            this.request.nodes.map(
                nodeId =>
                ({

                    nodeId,

                    type:
                        "entity",

                    children:
                        []

                })

            );



        return {


            sceneId:
                this.request.sceneId,



            root:
            {

                nodeId:
                    "spatial-scene-root",


                type:
                    "root",


                children

            },



            nodeCount:
                children.length + 1,



            state:
                "ready"


        };

    }

}
