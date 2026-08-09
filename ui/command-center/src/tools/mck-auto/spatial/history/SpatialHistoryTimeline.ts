import type {
    SpatialHistoryEntry
}
from "./SpatialHistoryEntry";


export interface SpatialHistoryTimeline {

    worldId: string;

    entries:
        SpatialHistoryEntry[];

}