export interface SpatialLayoutSchema {


    sceneId:
        string;


    mode:
        "GRID"
        |
        "FREE"
        |
        "STACK";


    dimensions: {

        width:
            number;

        height:
            number;

        depth:
            number;

    };


}