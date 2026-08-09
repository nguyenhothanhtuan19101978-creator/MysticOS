export interface SpatialSurfaceState {


    surfaceId:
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