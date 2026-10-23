/**
 * MCK-SPACE-010.3
 *
 * Spatial Intelligence Layer Contract
 */


export interface SpatialIntelligenceLayerContract {


    layerId:
        string;



    commandCenterId:
        string;



    intelligenceNodes:
        string[];



    activeZone:
        string;



    state:
        "ready"
        |
        "inactive";

}
