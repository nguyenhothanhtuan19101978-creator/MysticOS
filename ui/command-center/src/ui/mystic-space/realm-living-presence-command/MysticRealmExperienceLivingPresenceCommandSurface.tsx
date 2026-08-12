interface Props {

    realmId:
        string;


    presenceState:
        string;

}



export function MysticRealmExperienceLivingPresenceCommandSurface({

    realmId,

    presenceState

}: Props){


    return (

        <section

            data-realm-living-presence-command="true"

            data-realm-id={realmId}

        >

            <div

                data-presence-state={presenceState}

            >

                Living Presence:

                {" "}

                {presenceState}

            </div>


        </section>

    );

}
