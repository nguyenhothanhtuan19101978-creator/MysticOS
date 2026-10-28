export type TempleEmblemPosition =

    | "CENTER"

    | "NORTH"

    | "SOUTH"

    | "EAST"

    | "WEST";



export type TempleEmblemScale =

    | "SMALL"

    | "MEDIUM"

    | "LARGE";



export interface TempleEmblemContract {


    id:

        string;



    symbol:

        string;



    title:

        string;



    meaning:

        string;



    position:

        TempleEmblemPosition;



    scale:

        TempleEmblemScale;



    color:

        string;



    intensity:

        number;



    enabled:

        boolean;

}