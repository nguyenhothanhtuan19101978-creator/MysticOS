export type FounderLockState =

    | "LOCKED"

    | "VERIFYING"

    | "VERIFIED"

    | "OPEN";



export interface FounderLockContract {


    id:

        string;



    state:

        FounderLockState;



    protectionLevel:

        number;



    hiddenCommandEnabled:

        boolean;



    enabled:

        boolean;

}