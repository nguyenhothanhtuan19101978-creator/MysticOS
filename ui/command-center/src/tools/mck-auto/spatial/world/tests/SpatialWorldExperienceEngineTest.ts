import {
    SpatialWorldExperienceEngine
}
from "../SpatialWorldExperienceEngine";



export function runSpatialWorldExperienceEngineTest():

boolean {


    const engine =
        new SpatialWorldExperienceEngine();



    const result =
        engine.present(

            {

                id:
                    "world-001",

                name:
                    "Mystic Spatial World",

                description:
                    "Founder experience space",

                scenes:
                    [
                        "command-center"
                    ],

                createdAt:
                    Date.now()

            },

            {

                sceneId:
                    "command-center",

                focus:
                    "constitution",

                visibility:
                    "PRIMARY",

                timestamp:
                    Date.now()

            }

        );



    return (

        result.mode ===
        "PRIMARY"

    );

}