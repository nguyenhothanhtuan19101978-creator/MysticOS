export type SpatialMarkerType =
    | "FOCUS"
    | "REFERENCE"
    | "BOUNDARY";


export interface SpatialContextMarker {

    objectId: string;

    type: SpatialMarkerType;

    label: string;

}