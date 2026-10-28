export type MysticOSInteractionResponseType =

    | "ACKNOWLEDGED"
    | "OBSERVING"
    | "RESPONDING"
    | "IDLE";



export interface MysticOSInteractionResponseContract {

    type:
        MysticOSInteractionResponseType;


    active:
        boolean;


    message:
        string;


    timestamp:
        number;

}