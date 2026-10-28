export interface SpatialPersistenceRecord {

    recordId: string;

    worldId: string;

    snapshotId: string;

    objects: string[];

    relationships: string[];

    persistedAt: number;

}