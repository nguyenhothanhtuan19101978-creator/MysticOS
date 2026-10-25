export type FounderCommandVisibility =

    | "HIDDEN"

    | "REVEALED";



export interface FounderCommandContract {


    id:

        string;



    label:

        string;



    description:

        string;



    visibility:

        FounderCommandVisibility;



    enabled:

        boolean;

}