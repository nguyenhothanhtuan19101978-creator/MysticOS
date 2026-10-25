import type {
    SpatialInteractionEvent
}
from "./SpatialInteractionEvent";


export interface SpatialInteractionContext {

    activeWorld?: string;

    activeScene?: string;

    selectedTarget?: string;

    interactionHistory:
        SpatialInteractionEvent[];

}