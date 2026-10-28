import type {
    MysticOSSpatialAwarenessContract
} from "../contracts/MysticOSSpatialAwarenessContract";


export interface MysticOSSpatialAwarenessState {

    awareness:
        MysticOSSpatialAwarenessContract;


    active:
        boolean;


    timestamp:
        number;

}



export function createSpatialAwarenessState(

    awareness:
        MysticOSSpatialAwarenessContract

): MysticOSSpatialAwarenessState {


    return {

        awareness,


        active:

            awareness.interactionActive,


        timestamp:

            Date.now()

    };

}