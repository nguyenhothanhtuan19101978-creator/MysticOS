export interface SpatialPersistenceEvidence {

    recordId: string;

    worldId: string;

    persistenceStatus:
        "STORED"
        |
        "UPDATED";


    timestamp: number;

}