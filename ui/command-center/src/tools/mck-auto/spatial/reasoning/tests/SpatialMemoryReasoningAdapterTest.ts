import { SpatialMemoryReasoningAdapter } from "../SpatialMemoryReasoningAdapter";


export function runSpatialMemoryReasoningAdapterTest(): boolean {


    const adapter =
        new SpatialMemoryReasoningAdapter();


    const result =
        adapter.adapt({

            module:
                "MCK-SPACE-002.4",

            source:
                "SpatialContextResult",

            available:
                true,

            confidence:
                1,

            timestamp:
                Date.now()

        });


    return (

        result.ready === true

        &&

        result.confidence === 1

    );

}