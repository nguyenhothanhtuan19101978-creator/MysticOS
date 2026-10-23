/**
 * MCK-SPACE-009.4
 *
 * Adaptive Spatial Rendering Quality Provider
 */


import type {
AdaptiveSpatialQualityContract
}
from "./AdaptiveSpatialQualityContract";



export interface AdaptiveSpatialQualityRequest {


    deviceClass:
        "desktop"
        |
        "mobile"
        |
        "tablet"
        |
        "xr";

}




export class AdaptiveSpatialQualityProvider {


    private readonly request:
        AdaptiveSpatialQualityRequest;



    constructor(
        request:
        AdaptiveSpatialQualityRequest
    ){

        this.request =
            request;

    }



    provide():
        AdaptiveSpatialQualityContract {


        switch(
            this.request.deviceClass
        ){


            case "mobile":

                return {

                    qualityId:
                        "adaptive-spatial-quality",


                    deviceClass:
                        "mobile",


                    renderQuality:
                        "adaptive",


                    targetFPS:
                        60,


                    adaptive:
                        true,


                    state:
                        "ready"

                };



            case "tablet":

                return {

                    qualityId:
                        "adaptive-spatial-quality",


                    deviceClass:
                        "tablet",


                    renderQuality:
                        "medium",


                    targetFPS:
                        60,


                    adaptive:
                        true,


                    state:
                        "ready"

                };



            default:

                return {

                    qualityId:
                        "adaptive-spatial-quality",


                    deviceClass:
                        this.request.deviceClass,


                    renderQuality:
                        "high",


                    targetFPS:
                        60,


                    adaptive:
                        false,


                    state:
                        "ready"

                };

        }

    }

}
