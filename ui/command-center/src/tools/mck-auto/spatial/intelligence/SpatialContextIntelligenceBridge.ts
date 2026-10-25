import type { SpatialContextResult } from "../context/SpatialContextResult";
import type { SpatialIntelligenceContext } from "./SpatialIntelligenceContext";


export class SpatialContextIntelligenceBridge {


    bridge(
        result: SpatialContextResult
    ): SpatialIntelligenceContext {


        return {

            module:
                "MCK-SPACE-002.4",


            source:
                result.source,


            available:
                result.found,


            confidence:
                result.confidence,


            timestamp:
                Date.now()

        };

    }

}