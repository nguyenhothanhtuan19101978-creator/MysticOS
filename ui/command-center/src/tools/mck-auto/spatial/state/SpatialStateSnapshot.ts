import type {
    SpatialWorldState
}
from "./SpatialWorldState";


export interface SpatialStateSnapshot {

    snapshotId: string;

    state:
        SpatialWorldState;


    createdAt:
        number;

}