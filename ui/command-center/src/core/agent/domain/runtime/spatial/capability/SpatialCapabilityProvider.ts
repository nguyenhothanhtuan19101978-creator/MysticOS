/**
 * MCK-SPACE-003.5
 *
 * Spatial Capability Provider
 */


import type {
    SpatialCapabilityContract
} from "./SpatialCapabilityContract";



export interface SpatialCapabilityRequest {


    deviceClass:
        "desktop"
        | "mobile";

}



export class SpatialCapabilityProvider {


    private readonly request:
        SpatialCapabilityRequest;



    constructor(
        request:
            SpatialCapabilityRequest
    ) {

        this.request =
            request;

    }



    provide():
        SpatialCapabilityContract {


        if (
            this.request.deviceClass ===
            "desktop"
        ) {

            return {

                deviceClass:
                    "desktop",

                spatialLevel:
                    "full",

                interactionMode:
                    "pointer"

            };

        }



        return {

            deviceClass:
                "mobile",

            spatialLevel:
                "adaptive",

            interactionMode:
                "touch"

        };

    }

}
