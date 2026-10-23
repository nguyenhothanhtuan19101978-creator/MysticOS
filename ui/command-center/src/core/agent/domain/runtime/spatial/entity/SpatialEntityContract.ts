/**
 * MCK-SPACE-003.2
 *
 * Spatial Entity Contract
 *
 * Responsibility:
 * Represent intelligence objects inside spatial world.
 *
 * Boundary:
 * Entity visualizes intelligence reference.
 * Entity does not own intelligence logic.
 */


export type SpatialEntityState =
    | "visible"
    | "hidden"
    | "inactive";



export interface SpatialCoordinate {

    x:
        number;


    y:
        number;


    z:
        number;

}



export interface SpatialEntityContract {


    entityId:
        string;



    name:
        string;



    state:
        SpatialEntityState;



    position:
        SpatialCoordinate;



    intelligenceReference:
        string;


}
