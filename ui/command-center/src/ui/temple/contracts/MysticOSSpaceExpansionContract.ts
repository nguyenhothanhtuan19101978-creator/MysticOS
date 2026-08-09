export type MysticOSExpansionType =

    | "CORE"

    | "MEMORY"

    | "INTELLIGENCE"

    | "AGENT"

    | "FUTURE";



export interface MysticOSSpaceExpansionContract {


    id:

        string;



    name:

        string;



    type:

        MysticOSExpansionType;



    enabled:

        boolean;



    description:

        string;


}