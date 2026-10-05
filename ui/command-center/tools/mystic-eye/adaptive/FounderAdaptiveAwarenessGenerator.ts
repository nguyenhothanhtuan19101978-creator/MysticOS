import {
    FounderAdaptiveAwareness
}
from "./FounderAdaptiveAwareness";


interface OptimizationInput {

    optimization?: {

        newInterval?: number;

        reason?: string;

    };

}


interface AttentionInput {

    attention?: Record<string, unknown>;

}


export class FounderAdaptiveAwarenessGenerator {


    generate(
        optimization: OptimizationInput,
        attention: AttentionInput
    ): FounderAdaptiveAwareness {


        const result:
            FounderAdaptiveAwareness = {


            source:
                "MYSTIC_EYE",


            target:
                "FOUNDER",


            type:
                "ADAPTIVE_AWARENESS",


            awareness:
                {


                    focus:
                        Object.keys(
                            attention.attention
                            ??
                            {}
                        )[0]
                        ??
                        "UNKNOWN",


                    observationInterval:
                        optimization.optimization?.newInterval
                        ??
                        5000,


                    reason:
                        optimization.optimization?.reason
                        ??
                        "No optimization"


                },


            authority:
                "FOUNDER_REVIEW"


        };


        return result;


    }


}