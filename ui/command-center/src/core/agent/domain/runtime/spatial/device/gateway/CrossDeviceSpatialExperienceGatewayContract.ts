/**
 * MCK-SPACE-009.5
 *
 * Cross Device Spatial Experience Gateway Contract
 */


export type SpatialExperienceDevice =
    | "desktop"
    | "mobile"
    | "tablet"
    | "xr";



export interface CrossDeviceSpatialExperienceGatewayContract {


    gatewayId:
        string;



    deviceClass:
        SpatialExperienceDevice;



    runtimeMode:
        "adaptive"
        |
        "native";



    inputReady:
        boolean;



    renderingReady:
        boolean;



    state:
        "ready"
        |
        "inactive";

}
