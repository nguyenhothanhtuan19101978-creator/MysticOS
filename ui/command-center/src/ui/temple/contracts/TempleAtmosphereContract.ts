export type TempleAtmosphereMode =

    | "CALM"

    | "ACTIVE"

    | "AWAKENED";



export interface TempleAtmosphereContract {


    id:

        string;



    mode:

        TempleAtmosphereMode;



    intensity:

        number;



    enabled:

        boolean;


}