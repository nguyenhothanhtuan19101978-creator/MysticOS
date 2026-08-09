export type FounderInteractionState =

    | "IDLE"

    | "TOUCHING"

    | "ACTIVATED";



export interface FounderTouchActivationContract {


    id:

        string;



    state:

        FounderInteractionState;



    duration:

        number;



    enabled:

        boolean;

}