/**
 * MCK-SPACE-005.7
 *
 * Spatial Founder Experience Gateway Contract
 */


export type FounderExperienceIntent =
    | "observe"
    | "focus"
    | "inspect";



export interface SpatialFounderExperienceGatewayContract {


    gatewayId:
        string;



    founderIntent:
        FounderExperienceIntent;



    entityId:
        string;



    experienceState:
        "synchronized"
        | "pending";

}
