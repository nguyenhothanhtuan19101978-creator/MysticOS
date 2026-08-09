export type TempleHarmonyLevel =

    | "LOW"

    | "BALANCED"

    | "HIGH";



export interface TempleHarmonyContract {


    id:

        string;



    level:

        TempleHarmonyLevel;



    environmentWeight:

        number;



    rhythmWeight:

        number;



    atmosphereWeight:

        number;



    enabled:

        boolean;

}