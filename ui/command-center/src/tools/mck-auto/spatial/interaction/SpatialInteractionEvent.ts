export type SpatialInteractionType =
    | "SELECT"
    | "FOCUS"
    | "OPEN"
    | "EXPAND"
    | "MOVE"
    | "LINK";


export interface SpatialInteractionEvent {

    id: string;

    type: SpatialInteractionType;

    targetId: string;

    timestamp: number;

}