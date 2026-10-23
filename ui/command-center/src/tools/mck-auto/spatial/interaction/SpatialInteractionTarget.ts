export type SpatialInteractionTargetType =
    | "WORLD"
    | "SCENE"
    | "REGION"
    | "OBJECT"
    | "CONTEXT";


export interface SpatialInteractionTarget {

    id: string;

    type: SpatialInteractionTargetType;

    name: string;

}