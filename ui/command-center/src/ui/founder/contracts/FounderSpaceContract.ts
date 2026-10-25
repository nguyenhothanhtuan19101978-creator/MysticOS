export type FounderSpaceMode =

    | "DORMANT"

    | "ACTIVE"

    | "FOCUS";



export interface FounderSpaceContract {


    id:

        string;



    name:

        string;



    mode:

        FounderSpaceMode;



    identity:

        string;



    enabled:

        boolean;

}