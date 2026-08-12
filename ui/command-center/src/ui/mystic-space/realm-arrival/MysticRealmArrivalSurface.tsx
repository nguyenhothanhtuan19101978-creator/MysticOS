import type {
    MysticOSRealmArrivalState
}
from "../../temple/space/MysticOSRealmArrivalState";

import {
    MysticRealmArrivalIdentity
}
from "./MysticRealmArrivalIdentity";

import {
    MysticRealmArrivalAtmosphere
}
from "./MysticRealmArrivalAtmosphere";


interface Props {

    arrival:
        MysticOSRealmArrivalState;

}


export function MysticRealmArrivalSurface({

    arrival

}: Props){

    if(!arrival.arrived){

        return null;

    }


    return (

        <section

            data-realm-arrival-surface="true"

            data-realm-id={arrival.realmId}

        >

            <MysticRealmArrivalAtmosphere />

            <MysticRealmArrivalIdentity

                arrival={arrival}

            />

        </section>

    );

}

