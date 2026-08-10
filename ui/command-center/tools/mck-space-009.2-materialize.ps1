$root =
"src/core/agent/domain/runtime/spatial/device/adapter"


New-Item `
-ItemType Directory `
-Force `
"$root/tests" |
Out-Null



@'
/**
 * MCK-SPACE-009.2
 *
 * Mobile Spatial Runtime Adapter Contract
 */


export interface MobileSpatialRuntimeAdapterContract {


    adapterId:
        string;



    deviceClass:
        "mobile";



    interactionMode:
        "touch"
        |
        "gesture";



    orientationSupport:
        "portrait-landscape";



    renderingMode:
        "adaptive";



    state:
        "ready"
        |
        "inactive";

}
'@ |
Set-Content `
"$root/MobileSpatialRuntimeAdapterContract.ts" `
-Encoding UTF8





@'
/**
 * MCK-SPACE-009.2
 *
 * Mobile Spatial Runtime Adapter Provider
 */


import type {
MobileSpatialRuntimeAdapterContract
}
from "./MobileSpatialRuntimeAdapterContract";



export class MobileSpatialRuntimeAdapterProvider {



    provide():
        MobileSpatialRuntimeAdapterContract {


        return {


            adapterId:
                "mobile-spatial-runtime-adapter",



            deviceClass:
                "mobile",



            interactionMode:
                "gesture",



            orientationSupport:
                "portrait-landscape",



            renderingMode:
                "adaptive",



            state:
                "ready"


        };

    }

}
'@ |
Set-Content `
"$root/MobileSpatialRuntimeAdapterProvider.ts" `
-Encoding UTF8





@'
/**
 * MCK-SPACE-009.2
 *
 * Mobile Spatial Runtime Adapter Test
 */


import {
MobileSpatialRuntimeAdapterProvider
}
from "../MobileSpatialRuntimeAdapterProvider";



const adapter =
new MobileSpatialRuntimeAdapterProvider()
.provide();



if(
adapter.deviceClass !== "mobile"
){

throw new Error(
"Mobile class failed"
);

}



if(
adapter.interactionMode !== "gesture"
){

throw new Error(
"Gesture mode failed"
);

}



if(
adapter.renderingMode !== "adaptive"
){

throw new Error(
"Adaptive rendering failed"
);

}



console.log(
"MobileSpatialRuntimeAdapterProviderTest PASS",
adapter
);
'@ |
Set-Content `
"$root/tests/MobileSpatialRuntimeAdapterProviderTest.ts" `
-Encoding UTF8



Write-Host "
MCK-SPACE-009.2 Materialization Complete
"