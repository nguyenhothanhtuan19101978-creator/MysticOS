import type {
    SpatialObject
}
from "./SpatialObject";


import type {
    SpatialRelationship
}
from "./SpatialRelationship";


export interface SpatialRelationshipMap {


    objects:
        SpatialObject[];


    relationships:
        SpatialRelationship[];


}