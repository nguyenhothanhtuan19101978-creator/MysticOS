import type {
    MysticOSRealmArrivalState
}
from "../../temple/space/MysticOSRealmArrivalState";

import {
    MysticRealmPresenceAtmosphereField
}
from "./MysticRealmPresenceAtmosphereField";


interface Props {

    arrival:
        MysticOSRealmArrivalState;

}



export function MysticRealmPresenceAtmosphereBinding({

    arrival

}:Props){


    if(!arrival.arrived){

        return null;

    }


    return (

        <div

            data-realm-presence-binding="true"

            data-realm-id={arrival.realmId}

        >

            <MysticRealmPresenceAtmosphereField

                realmId={arrival.realmId}

            />

        </div>

    );

}
