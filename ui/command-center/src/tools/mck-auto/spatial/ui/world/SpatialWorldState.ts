export interface SpatialWorldState {

    worldId:
        string;


    status:
        "CREATED"
        |
        "READY"
        |
        "ACTIVE";


    timestamp:
        number;

}