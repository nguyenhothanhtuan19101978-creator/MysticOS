interface Props {

    realmId:
        string;


    awarenessState:
        string;

}



export function MysticRealmExperienceUnifiedAwarenessCommandSurface({

    realmId,

    awarenessState

}: Props){


    return (

        <section

            data-realm-awareness-command-surface="true"

            data-realm-id={realmId}

        >

            <header

                data-awareness-state={awarenessState}

            >

                Realm Unified Awareness Command

            </header>


            <div

                data-command-awareness-layer="active"

            >

                {awarenessState}

            </div>


        </section>

    );

}
