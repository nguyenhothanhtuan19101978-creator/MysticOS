export type TempleRhythmMode =

    | "STILL"

    | "BREATH"

    | "FLOW";



export interface TempleLivingRhythmContract {


    id:

        string;



    mode:

        TempleRhythmMode;



    speed:

        number;



    intensity:

        number;



    enabled:

        boolean;

}