export type MysticPresenceState =

    | "DORMANT"

    | "AWAKE"

    | "OBSERVING"

    | "INTERACTING";





export interface MysticPresence {


    id:string;


    identityId:string;


    state:MysticPresenceState;


    currentContext:string;


    activatedAt:number;


}
