/**
 * MCK-SPACE-010.2
 *
 * Founder Spatial View Contract
 */


export interface FounderSpatialViewContract {


    viewId:
        string;



    founderId:
        string;



    commandCenterId:
        string;



    cameraId:
        string;



    focusMode:
        "overview"
        |
        "inspect";



    state:
        "active"
        |
        "inactive";

}
