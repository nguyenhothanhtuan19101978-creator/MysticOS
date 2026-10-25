import type { SpatialUIIntegrationContext }
from "./SpatialUIIntegrationContext";


export interface SpatialUIIntegrationResult {


    connected:
        boolean;


    surfaceId:
        string;


    state:
        string;

}



export class SpatialUIIntegration {


    connect(

        context:
            SpatialUIIntegrationContext

    ):
        SpatialUIIntegrationResult {


        return {


            connected:
                context.surface.active,


            surfaceId:
                context.surface.id,


            state:
                context.intelligenceState

        };

    }

}