export type TempleEnvironmentState =

    | "QUIET"

    | "BALANCED"

    | "ACTIVE";



export interface TempleEnvironmentContract {


    id:

        string;



    state:

        TempleEnvironmentState;



    brightness:

        number;



    harmony:

        number;



    enabled:

        boolean;

}