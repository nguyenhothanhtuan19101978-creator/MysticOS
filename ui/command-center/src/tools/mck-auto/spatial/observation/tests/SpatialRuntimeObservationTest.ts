import { SpatialRuntimeObservationLayer } from "../SpatialRuntimeObservation";


export function runSpatialRuntimeObservationTest(): boolean {


    const observer =
        new SpatialRuntimeObservationLayer();


    const result =
        observer.observe({

            sceneId:
                "TEST-SCENE",


            enabled:
                true,


            timestamp:
                Date.now()

        });


    return (

        result.sceneId ===
            "TEST-SCENE"

        &&

        result.active === true

    );

}