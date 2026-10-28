interface Props {

    realmId:
        string;


    evolutionIntelligenceState:
        string;

}



export function MysticRealmExperienceEvolutionIntelligenceSurface({

    realmId,

    evolutionIntelligenceState

}: Props){


    return (

        <section

            data-realm-evolution-intelligence="true"

            data-realm-id={realmId}

        >

            <div

                data-evolution-intelligence-state={
                    evolutionIntelligenceState
                }

            >

                Evolution Intelligence:

                {" "}

                {evolutionIntelligenceState}

            </div>


        </section>

    );

}
