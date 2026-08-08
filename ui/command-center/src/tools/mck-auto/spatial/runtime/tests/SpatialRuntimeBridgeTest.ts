import { SpatialRuntimeBridge } from "../SpatialRuntimeBridge";


export function runSpatialRuntimeBridgeTest(): boolean {


    const bridge =
        new SpatialRuntimeBridge();


    const result =
        bridge.initialize({

            module:
                "MCK-SPACE-001.5",

            passed:
                true,

            checkedRules:
                1,

            timestamp:
                Date.now()

        });


    return result.success;

}