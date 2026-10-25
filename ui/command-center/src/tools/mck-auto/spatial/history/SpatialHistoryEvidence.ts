export interface SpatialHistoryEvidence {

    worldId: string;

    historyLength: number;

    timelineStatus:
        "RECORDED"
        |
        "EMPTY";


    timestamp: number;

}