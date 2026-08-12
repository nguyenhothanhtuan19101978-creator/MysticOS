import type {
    MysticOSRealmArrivalState
}
from "../../temple/space/MysticOSRealmArrivalState";


interface Props {

    arrival:
        MysticOSRealmArrivalState;

}



export function MysticRealmPresenceInteractionRuntimeBinding({

    arrival

}: Props){


    if(!arrival.arrived){

        return null;

    }


    return (

        <div

            data-realm-runtime-binding="true"

            data-realm-id={arrival.realmId}

        >

            <span

                data-interaction-runtime="connected"

            >

                Realm Interaction Runtime Connected

            </span>


        </div>

    );

}
