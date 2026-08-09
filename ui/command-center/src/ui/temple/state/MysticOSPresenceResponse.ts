import type {
    MysticOSPresenceResponse
}
from "../contracts/MysticOSPresenceResponseContract";


export function resolvePresenceResponse(

    focused:boolean,

    state:string

):MysticOSPresenceResponse{


    if(focused){


        return {

            mode:"FOCUS",

            scale:1.12,

            glow:
            "0 0 160px #FFD700"

        };

    }



    if(state==="ACTIVE"){


        return {

            mode:"ACTIVE",

            scale:1.08,

            glow:
            "0 0 140px #FFD700"

        };

    }



    return {


        mode:"CALM",

        scale:1,

        glow:
        "0 0 70px #FFD700"


    };


}