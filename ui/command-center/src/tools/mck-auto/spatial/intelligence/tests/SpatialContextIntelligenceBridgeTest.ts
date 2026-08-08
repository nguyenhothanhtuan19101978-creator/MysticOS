import { SpatialContextIntelligenceBridge } from "../SpatialContextIntelligenceBridge";


export function runSpatialContextIntelligenceBridgeTest(): boolean {


    const bridge =
        new SpatialContextIntelligenceBridge();


    const context =
        bridge.bridge({

            module:
                "MCK-SPACE-002.3",

            found:
                true,

            source:
                "SpatialMemoryRecord",

            confidence:
                1,

            timestamp:
                Date.now()

        });


    return (

        context.available === true

        &&

        context.confidence === 1

    );

}