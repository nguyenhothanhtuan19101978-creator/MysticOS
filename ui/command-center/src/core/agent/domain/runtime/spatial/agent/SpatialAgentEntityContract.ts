/**
 * MCK-SPACE-011.1
 *
 * Spatial Agent Entity Contract
 */


export type SpatialAgentIntelligenceState =
    | "active"
    | "idle"
    | "unknown";



export interface SpatialAgentEntityContract {


    entityId:
        string;



    agentId:
        string;



    role:
        string;



    intelligenceState:
        SpatialAgentIntelligenceState;



    spatialZone:
        string;



    state:
        "ready"
        |
        "inactive";

}
