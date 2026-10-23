export type FounderCommandRevealState =

    | "HIDDEN"

    | "REVEALING"

    | "VISIBLE"

    | "CLOSING";



export interface FounderCommandRevealContract {


    id:

        string;



    state:

        FounderCommandRevealState;



    duration:

        number;



    enabled:

        boolean;

}