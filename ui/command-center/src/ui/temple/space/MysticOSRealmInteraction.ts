export type MysticOSRealmInteractionType =
    | "ENTER"
    | "FOCUS"
    | "SELECT"
    | "OBSERVE"
    | "EXIT";


export interface MysticOSRealmInteraction {

    realmId:string;

    zoneId:string;

    type:
        MysticOSRealmInteractionType;


    active:boolean;


    timestamp:number;

}