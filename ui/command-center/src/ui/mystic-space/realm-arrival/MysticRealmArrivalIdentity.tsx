import type {
    MysticOSRealmArrivalState
}
from "../../temple/space/MysticOSRealmArrivalState";


interface Props {

    arrival:
        MysticOSRealmArrivalState;

}


export function MysticRealmArrivalIdentity({

    arrival

}: Props){

    return (

        <div

            data-realm-arrival-identity="true"

        >

            <h2>

                {arrival.realmId}

            </h2>


            <p>

                Realm Presence Established

            </p>


            <span>

                Arrival State:

                {" "}

                {String(arrival.arrived)}

            </span>


        </div>

    );

}

