export type SpatialEntitySelectionState =
    | "selected"
    | "focused"
    | "released";


export interface SpatialEntitySelectionContract {

    selectionId:
        string;


    entityId:
        string;


    entityType:
        string;


    state:
        SpatialEntitySelectionState;


    focusEnabled:
        boolean;

}
