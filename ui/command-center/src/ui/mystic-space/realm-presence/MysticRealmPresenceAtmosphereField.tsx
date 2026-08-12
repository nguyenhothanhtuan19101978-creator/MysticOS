interface Props {

    realmId:
        string;

}


export function MysticRealmPresenceAtmosphereField({

    realmId

}:Props){


    return (

        <div

            data-realm-atmosphere-field="true"

            data-realm-id={realmId}

        >

            <div

                data-presence-state="active"

            >

                Living Presence Atmosphere

            </div>


        </div>

    );

}
