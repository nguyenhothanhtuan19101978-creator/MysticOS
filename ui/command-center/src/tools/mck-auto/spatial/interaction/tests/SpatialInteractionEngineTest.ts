import {
    SpatialInteractionEngine
}
from "../SpatialInteractionEngine";


export function runSpatialInteractionEngineTest():

boolean {


    const engine =
        new SpatialInteractionEngine();



    const result =
        engine.process(

            {

                activeWorld:
                    "mystic-world",


                interactionHistory:
                    []

            },


            {

                id:
                    "interaction-001",


                type:
                    "SELECT",


                targetId:
                    "constitution-core",


                timestamp:
                    Date.now()

            }

        );



    return (

        result.context.selectedTarget
        ===
        "constitution-core"

        &&

        result.evidence.result
        ===
        "SPATIAL_CONTEXT_UPDATED"

    );


}