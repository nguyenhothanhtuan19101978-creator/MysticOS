import type {
    MysticOSPortalTransition
}
from "./MysticOSPortalTransition";



export function createPortalTransition(

    realmId:string

):MysticOSPortalTransition {


    return {


        portalId:

            `portal-${realmId}`,



        realmId,



        type:

            "OPEN",



        active:

            true,



        progress:

            0,



        timestamp:

            Date.now()

    };

}