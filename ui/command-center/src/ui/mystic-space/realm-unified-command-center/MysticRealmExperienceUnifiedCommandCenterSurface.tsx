interface Props {

    realmId:
        string;


    commandState:
        string;

}



export function MysticRealmExperienceUnifiedCommandCenterSurface({

    realmId,

    commandState

}: Props){


    return (

        <section

            data-realm-unified-command-center="true"

            data-realm-id={realmId}

        >

            <header

                data-command-state={commandState}

            >

                Realm Unified Command Center

            </header>


            <div

                data-command-center-layer="active"

            >

                {commandState}

            </div>


        </section>

    );

}
