export interface SpatialSurfaceContract {


    active:
        boolean;



    worlds:
        SpatialWorldSurface[];



    timestamp:
        number;

}



export interface SpatialWorldSurface {


    id:
        string;



    name:
        string;



    status:
        "ONLINE"
        |
        "OFFLINE";



    entities:
        number;

}