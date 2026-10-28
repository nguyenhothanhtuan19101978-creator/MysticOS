interface Props {

    realmId:
        string;


    evolutionState:
        string;


}



export function MysticRealmEvolutionAwarenessSurface({

    realmId,

    evolutionState

}: Props){


    return (

        <section

            data-realm-evolution-awareness="true"

            data-realm-id={realmId}

        >

            <div

                data-evolution-state={evolutionState}

            >

                Evolution Awareness:

                {" "}

                {evolutionState}

            </div>


        </section>

    );

}
