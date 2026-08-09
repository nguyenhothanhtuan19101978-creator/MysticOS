export type PresenceResponseMode =

    | "CALM"

    | "FOCUS"

    | "ACTIVE";



export interface MysticOSPresenceResponse {


    mode:
        PresenceResponseMode;


    scale:
        number;


    glow:
        string;


}