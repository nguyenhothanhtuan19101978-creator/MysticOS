/**
 * MCK-SPACE-009.4
 *
 * Adaptive Spatial Rendering Quality Contract
 */


export type SpatialRenderQuality =
    | "high"
    | "medium"
    | "adaptive";



export type SpatialQualityDeviceClass =
    | "desktop"
    | "mobile"
    | "tablet"
    | "xr";



export interface AdaptiveSpatialQualityContract {


    qualityId:
        string;



    deviceClass:
        SpatialQualityDeviceClass;



    renderQuality:
        SpatialRenderQuality;



    targetFPS:
        number;



    adaptive:
        boolean;



    state:
        "ready"
        |
        "unknown";

}
