import type { SpatialRuntimeObservation } from "../observation/SpatialRuntimeObservation";
import type { SpatialIntelligenceSignal } from "./SpatialIntelligenceSignal";


export class SpatialRuntimeIntelligenceAdapter {


    analyze(
        observation: SpatialRuntimeObservation
    ): SpatialIntelligenceSignal {


        return {

            module:
                "MCK-SPACE-001.8",


            sceneId:
                observation.sceneId,


            active:
                observation.active,


            confidence:
                observation.active
                    ? 1
                    : 0.5,


            timestamp:
                Date.now()

        };

    }

}