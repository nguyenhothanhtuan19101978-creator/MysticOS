import { SpatialContextRetrievalLayer } from "../SpatialContextRetrievalLayer";


export function runSpatialContextRetrievalTest(): boolean {


    const layer =
        new SpatialContextRetrievalLayer();


    const result =
        layer.retrieve({

            module:
                "MCK-SPACE-002.2",

            sceneId:
                "SCENE-001",

            status:
                "APPROVED",

            confidence:
                1,

            timestamp:
                Date.now()

        });


    return (

        result.found === true

        &&

        result.confidence === 1

    );

}