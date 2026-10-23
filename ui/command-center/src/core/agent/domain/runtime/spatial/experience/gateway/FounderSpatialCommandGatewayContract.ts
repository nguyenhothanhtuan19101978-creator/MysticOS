/**
 * MCK-SPACE-010.5
 *
 * Founder Spatial Command Gateway Contract
 */


export interface FounderSpatialCommandGatewayContract {


    gatewayId:
        string;



    founderId:
        string;



    command:
        string;



    targetEntityId:
        string;



    executionState:
        "received"
        |
        "executed"
        |
        "rejected";



    state:
        "ready"
        |
        "inactive";

}
