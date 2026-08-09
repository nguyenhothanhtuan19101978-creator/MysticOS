export type MysticOSSpatialAwarenessLevel =

    | "DORMANT"
    | "OBSERVING"
    | "ACTIVE"
    | "RESPONDING";



export interface MysticOSSpatialAwarenessContract {

    level:
        MysticOSSpatialAwarenessLevel;


    focused:
        boolean;


    interactionActive:
        boolean;


    message:
        string;


    timestamp:
        number;

}