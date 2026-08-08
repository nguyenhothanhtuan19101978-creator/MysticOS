import { SpatialRuntimeIntelligenceAdapter } from "../SpatialRuntimeIntelligenceAdapter";


export function runSpatialRuntimeIntelligenceAdapterTest(): boolean {


    const adapter =
        new SpatialRuntimeIntelligenceAdapter();


    const signal =
        adapter.analyze({

            sceneId:
                "TEST-SCENE",


            active:
                true,


            observedAt:
                Date.now()

        });


    return (

        signal.sceneId ===
            "TEST-SCENE"

        &&

        signal.confidence === 1

    );

}