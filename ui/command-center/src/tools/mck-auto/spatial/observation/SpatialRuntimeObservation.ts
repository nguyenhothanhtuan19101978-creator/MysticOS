import type { SpatialRuntimeContext } from "../runtime/SpatialRuntimeBridge";


export interface SpatialRuntimeObservation {

    sceneId: string;

    active: boolean;

    observedAt: number;

}



export class SpatialRuntimeObservationLayer {


    observe(
        context: SpatialRuntimeContext
    ): SpatialRuntimeObservation {


        return {

            sceneId:
                context.sceneId,


            active:
                context.enabled,


            observedAt:
                Date.now()

        };

    }

}