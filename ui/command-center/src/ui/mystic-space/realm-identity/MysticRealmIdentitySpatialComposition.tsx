import type {
    MysticOSRealmArrivalState
}
from "../../temple/space/MysticOSRealmArrivalState";

import {
    MysticRealmIdentityFrame
}
from "./MysticRealmIdentityFrame";


interface Props {

    arrival:
        MysticOSRealmArrivalState;

}


export function MysticRealmIdentitySpatialComposition({

    arrival

}: Props){


    if(!arrival.arrived){

        return null;

    }


    return (

        <div

            data-realm-identity-space="true"

            data-realm-id={arrival.realmId}

        >

            <MysticRealmIdentityFrame

                realmId={arrival.realmId}

            />

        </div>

    );

}
