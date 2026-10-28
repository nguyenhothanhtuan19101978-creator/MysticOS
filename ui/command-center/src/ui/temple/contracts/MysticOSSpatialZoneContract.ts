export type MysticOSSpatialZoneType =

    | "CORE"

    | "INTELLIGENCE"

    | "MEMORY"

    | "AGENT";



export interface MysticOSSpatialZoneContract {


    id:

        string;



    name:

        string;



    type:

        MysticOSSpatialZoneType;



    active:

        boolean;



}