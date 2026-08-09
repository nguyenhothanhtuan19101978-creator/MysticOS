export type TempleSpaceZone =

    | "INNER"

    | "OUTER"

    | "FUTURE";



export interface TempleSpatialExpansionContract {


    id:

        string;



    name:

        string;



    zone:

        TempleSpaceZone;



    description:

        string;



    enabled:

        boolean;



    expandable:

        boolean;

}