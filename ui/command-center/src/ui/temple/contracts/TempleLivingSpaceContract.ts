export type TempleLivingState =

    | "DORMANT"

    | "CALM"

    | "ACTIVE"

    | "FLOWING";



export interface TempleLivingSpaceContract {


    id:

        string;



    name:

        string;



    state:

        TempleLivingState;



    intensity:

        number;



    responsive:

        boolean;



    enabled:

        boolean;

}