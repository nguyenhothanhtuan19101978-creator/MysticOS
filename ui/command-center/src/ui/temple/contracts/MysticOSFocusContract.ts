export type MysticOSFocusState =

    | "IDLE"

    | "FOCUSED";



export interface MysticOSFocusContract {


    state:
        MysticOSFocusState;


    timestamp:
        number;

}