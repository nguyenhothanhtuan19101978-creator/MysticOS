import type {
    SpatialObject
}
from "./SpatialObject";


import type {
    SpatialRelationship
}
from "./SpatialRelationship";


import type {
    SpatialRelationshipMap
}
from "./SpatialRelationshipMap";


export class SpatialRelationshipEngine {



    build(

        objects:
            SpatialObject[],

        relationships:
            SpatialRelationship[]

    ): SpatialRelationshipMap {


        return {


            objects,


            relationships


        };


    }


}