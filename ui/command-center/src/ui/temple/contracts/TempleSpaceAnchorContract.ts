export type TempleAnchorPosition =

    | "CENTER"

    | "NORTH"

    | "SOUTH"

    | "EAST"

    | "WEST";



export interface TempleSpaceAnchorContract {


    id:

        string;



    name:

        string;



    position:

        TempleAnchorPosition;



    radius:

        number;



    expandable:

        boolean;



    enabled:

        boolean;

}