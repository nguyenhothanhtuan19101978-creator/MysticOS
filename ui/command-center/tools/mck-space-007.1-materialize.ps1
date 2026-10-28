$root =
"src/core/agent/domain/runtime/spatial/visualization/scene"


New-Item `
-ItemType Directory `
-Force `
"$root/tests" |
Out-Null



@'
/**
 * MCK-SPACE-007.1
 *
 * Spatial Scene Graph Contract
 *
 * Foundation of 3D spatial hierarchy.
 */


export type SpatialSceneGraphNodeType =
    | "root"
    | "entity"
    | "system";



export interface SpatialSceneGraphNode {


    nodeId:
        string;



    type:
        SpatialSceneGraphNodeType;



    children:
        SpatialSceneGraphNode[];

}



export interface SpatialSceneGraphContract {


    sceneId:
        string;



    root:
        SpatialSceneGraphNode;



    nodeCount:
        number;



    state:
        "ready"
        |
        "empty";

}
'@ |
Set-Content `
"$root/SpatialSceneGraphContract.ts" `
-Encoding UTF8





@'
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
'@ |
Set-Content `
"$root/SpatialSceneGraphProvider.ts" `
-Encoding UTF8





@'
/**
 * MCK-SPACE-007.1
 *
 * Spatial Scene Graph Provider Test
 */


import {
SpatialSceneGraphProvider
}
from "../SpatialSceneGraphProvider";



const provider =
new SpatialSceneGraphProvider({

    sceneId:
        "founder-spatial-command-scene",


    nodes:
    [

        "constitution-core-node",

        "intelligence-core-node",

        "founder-awareness-node"

    ]

});



const graph =
provider.provide();



if(
graph.sceneId !==
"founder-spatial-command-scene"
){

throw new Error(
"Scene identity failed"
);

}



if(
graph.nodeCount !== 4
){

throw new Error(
"Scene node count failed"
);

}



if(
graph.root.children.length !== 3
){

throw new Error(
"Scene hierarchy failed"
);

}



if(
graph.state !== "ready"
){

throw new Error(
"Scene graph state failed"
);

}



console.log(
"SpatialSceneGraphProviderTest PASS",
graph
);
'@ |
Set-Content `
"$root/tests/SpatialSceneGraphProviderTest.ts" `
-Encoding UTF8



Write-Host "
MCK-SPACE-007.1 Materialization Complete
"