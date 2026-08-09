export type TempleAmbientMotionMode =

    | "STILL"

    | "FLOW"

    | "PULSE";



export interface TempleAmbientMotionContract {


    id:

        string;



    mode:

        TempleAmbientMotionMode;



    duration:

        number;



    enabled:

        boolean;

}