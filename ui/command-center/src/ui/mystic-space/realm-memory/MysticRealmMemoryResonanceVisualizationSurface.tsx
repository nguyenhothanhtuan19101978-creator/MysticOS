interface Props {

    realmId:
        string;


    resonanceState:
        string;

}



export function MysticRealmMemoryResonanceVisualizationSurface({

    realmId,

    resonanceState

}: Props){


    return (

        <section

            data-realm-memory-resonance="true"

            data-realm-id={realmId}

        >

            <div

                data-memory-resonance-state={resonanceState}

            >

                Memory Resonance:

                {" "}

                {resonanceState}

            </div>


        </section>

    );

}
