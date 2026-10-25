import {
    SpatialContextVisualizationEngine
}
from "../SpatialContextVisualizationEngine";


export function runSpatialContextVisualizationEngineTest():

boolean {


    const engine =
        new SpatialContextVisualizationEngine();



    const result =
        engine.create(

            {

                id:
                    "view-001",

                sceneId:
                    "command-center",

                title:
                    "Mystic Command View",

                visibleObjects:
                    [
                        "constitution-core"
                    ]

            },


            [

                {

                    objectId:
                        "constitution-core",

                    type:
                        "FOCUS",

                    label:
                        "Constitution"

                }

            ]

        );



    return (

        result.view.visibleObjects.length === 1
        &&
        result.markers.length === 1

    );


}