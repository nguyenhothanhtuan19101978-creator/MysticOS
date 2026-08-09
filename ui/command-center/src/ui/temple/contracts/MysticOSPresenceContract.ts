export type MysticOSPresenceState =
    | "DORMANT"
    | "PRESENT"
    | "ACTIVE"
    | "RESPONDING";


export interface MysticOSPresenceContract {

    state:
        MysticOSPresenceState;


    intensity:
        number;


    message?:
        string;

}