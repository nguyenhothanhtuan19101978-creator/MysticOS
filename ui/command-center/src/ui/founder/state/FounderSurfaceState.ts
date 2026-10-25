export type FounderSurfaceVisibility =

    | "HIDDEN"

    | "VISIBLE";



export interface FounderSurfaceState {


    visibility:

        FounderSurfaceVisibility;



    active:

        boolean;

}



export const MYSTICOS_FOUNDER_SURFACE_STATE:

FounderSurfaceState = {


    visibility:

        "VISIBLE",



    active:

        true

};