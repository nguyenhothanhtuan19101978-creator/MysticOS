/**
 * MCK-SPACE-003.5
 *
 * Spatial Capability Contract
 *
 * Responsibility:
 * Describe device spatial capability.
 *
 * Boundary:
 * Capability adapts presentation.
 * It does not change intelligence model.
 */


export type SpatialDeviceClass =
    | "desktop"
    | "mobile";



export type SpatialLevel =
    | "full"
    | "adaptive";



export type SpatialInteractionMode =
    | "pointer"
    | "touch";



export interface SpatialCapabilityContract {


    deviceClass:
        SpatialDeviceClass;



    spatialLevel:
        SpatialLevel;



    interactionMode:
        SpatialInteractionMode;

}
