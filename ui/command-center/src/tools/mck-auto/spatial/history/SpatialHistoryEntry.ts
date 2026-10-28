import type {
    SpatialTemporalEvent
}
from "./SpatialTemporalEvent";


export interface SpatialHistoryEntry {

    historyId: string;

    event:
        SpatialTemporalEvent;


    sequence:
        number;

}