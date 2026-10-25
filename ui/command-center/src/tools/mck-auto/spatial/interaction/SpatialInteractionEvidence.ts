import type {
    SpatialInteractionType
}
from "./SpatialInteractionEvent";


export interface SpatialInteractionEvidence {

    interactionId: string;

    eventType:
        SpatialInteractionType;

    targetId: string;

    result:
        string;

    timestamp:
        number;

}