import type {
    MysticOSRealmArrivalState
}
from "../../temple/space/MysticOSRealmArrivalState";

import {
    MysticRealmInteractionAnchor
}
from "./MysticRealmInteractionAnchor";


interface Props {

    arrival:
        MysticOSRealmArrivalState;

}



export function MysticRealmLivingPresenceInteractionSurface({

    arrival

}:Props){


    if(!arrival.arrived){

        return null;

    }


    return (

        <section

            data-realm-interaction-surface="true"

            data-realm-id={arrival.realmId}

        >

            <MysticRealmInteractionAnchor

                realmId={arrival.realmId}

            />

        </section>

    );

}
