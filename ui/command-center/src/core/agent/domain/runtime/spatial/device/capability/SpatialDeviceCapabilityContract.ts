/**
 * MCK-SPACE-009.1
 *
 * Spatial Device Capability Contract
 */


export type SpatialDeviceClass =
    | "desktop"
    | "mobile"
    | "tablet"
    | "xr";



export type SpatialInputCapability =
    | "mouse"
    | "keyboard"
    | "touch"
    | "gesture"
    | "sensor";



export interface SpatialDeviceCapabilityContract {


    deviceId:
        string;



    deviceClass:
        SpatialDeviceClass;



    inputCapabilities:
        SpatialInputCapability[];



    maxRenderQuality:
        "high"
        |
        "medium"
        |
        "adaptive";



    state:
        "ready"
        |
        "unknown";

}
