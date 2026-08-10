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
