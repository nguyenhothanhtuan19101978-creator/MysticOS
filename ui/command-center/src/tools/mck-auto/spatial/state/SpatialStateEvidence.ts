export interface SpatialStateEvidence {

    snapshotId: string;

    worldId: string;

    stateHash: string;

    synchronizationStatus:
        "SYNCED"
        |
        "UPDATED";


    timestamp:
        number;

}