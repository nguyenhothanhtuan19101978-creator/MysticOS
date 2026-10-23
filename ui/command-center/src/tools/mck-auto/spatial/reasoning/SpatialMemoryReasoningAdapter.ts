import type { SpatialIntelligenceContext } from "../intelligence/SpatialIntelligenceContext";
import type { SpatialReasoningContext } from "./SpatialReasoningContext";


export class SpatialMemoryReasoningAdapter {


    adapt(
        context: SpatialIntelligenceContext
    ): SpatialReasoningContext {


        return {

            module:
                "MCK-SPACE-002.5",


            source:
                context.source,


            ready:
                context.available,


            confidence:
                context.confidence,


            timestamp:
                Date.now()

        };

    }

}