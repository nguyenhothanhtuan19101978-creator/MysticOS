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
