import type {
    SpatialUIIntegrationContext
}
from "../integration/SpatialUIIntegrationContext";

import type {
    SpatialUIRuntimeState
}
from "./SpatialUIRuntimeState";


export class SpatialUIRuntimeGateway {


    start(

        context:
            SpatialUIIntegrationContext

    ):
        SpatialUIRuntimeState {


        return {


            status:
                "ACTIVE",


            connectedSurface:
                context.surface.id,


            lastUpdate:
                Date.now()

        };

    }


}