export type SpatialRelationshipType =
    | "CONNECTED"
    | "CONTAINS"
    | "ADJACENT"
    | "OVERLAY"
    | "DEPENDS_ON";


export interface SpatialRelationship {

    sourceObjectId: string;

    targetObjectId: string;

    relationshipType:
        SpatialRelationshipType;

}