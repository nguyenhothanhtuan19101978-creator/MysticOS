export interface SpatialTemporalEvent {

    eventId: string;

    worldId: string;

    snapshotId: string;

    eventType:
        "CREATED"
        |
        "UPDATED"
        |
        "RESTORED";


    timestamp: number;

}