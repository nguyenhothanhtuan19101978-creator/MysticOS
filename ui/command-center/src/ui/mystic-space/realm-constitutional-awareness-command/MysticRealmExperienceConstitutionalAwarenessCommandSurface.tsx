interface Props {

    realmId:
        string;


    constitutionalState:
        string;

}



export function MysticRealmExperienceConstitutionalAwarenessCommandSurface({

    realmId,

    constitutionalState

}: Props){


    return (

        <section

            data-realm-constitutional-awareness-command="true"

            data-realm-id={realmId}

        >

            <header

                data-constitutional-state={constitutionalState}

            >

                Realm Constitutional Awareness

            </header>


            <div

                data-constitutional-command-layer="active"

            >

                {constitutionalState}

            </div>


        </section>

    );

}
