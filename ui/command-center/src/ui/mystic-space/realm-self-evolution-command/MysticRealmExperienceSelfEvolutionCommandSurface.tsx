interface Props {

    realmId:
        string;


    evolutionState:
        string;

}



export function MysticRealmExperienceSelfEvolutionCommandSurface({

    realmId,

    evolutionState

}: Props){


    return (

        <section

            data-realm-self-evolution-command="true"

            data-realm-id={realmId}

        >

            <header

                data-evolution-state={evolutionState}

            >

                Realm Self Evolution Command

            </header>


            <div

                data-evolution-command-layer="active"

            >

                {evolutionState}

            </div>


        </section>

    );

}
