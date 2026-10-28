export type MysticOSState =

    | "DORMANT"

    | "PRESENT"

    | "AWARE"

    | "ACTIVE"

    | "RESPONDING";



export interface MysticOSStateContract {


    state:
        MysticOSState;


    intensity:
        number;


    description:
        string;


}