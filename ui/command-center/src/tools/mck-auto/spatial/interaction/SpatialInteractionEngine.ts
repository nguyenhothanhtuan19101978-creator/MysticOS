import type {
    SpatialInteractionEvent
}
from "./SpatialInteractionEvent";


import type {
    SpatialInteractionContext
}
from "./SpatialInteractionContext";


import type {
    SpatialInteractionEvidence
}
from "./SpatialInteractionEvidence";


export class SpatialInteractionEngine {


    process(

        context:
            SpatialInteractionContext,

        event:
            SpatialInteractionEvent

    ): {

        context:
            SpatialInteractionContext;

        evidence:
            SpatialInteractionEvidence;

    } {


        const updatedContext:
            SpatialInteractionContext = {


                ...context,


                selectedTarget:
                    event.targetId,


                interactionHistory:
                    [

                        ...context.interactionHistory,

                        event

                    ]

            };



        return {


            context:
                updatedContext,


            evidence:
                {

                    interactionId:
                        event.id,


                    eventType:
                        event.type,


                    targetId:
                        event.targetId,


                    result:
                        "SPATIAL_CONTEXT_UPDATED",


                    timestamp:
                        Date.now()

                }

        };


    }


}