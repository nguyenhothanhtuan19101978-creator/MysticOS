interface Props {

    realmId:
        string;


    civilizationState:
        string;

}



export function MysticRealmExperienceCivilizationIntelligenceSurface({

    realmId,

    civilizationState

}: Props){


    return (

        <section

            data-realm-civilization-intelligence="true"

            data-realm-id={realmId}

        >

            <header

                data-civilization-state={civilizationState}

            >

                Civilization Intelligence

            </header>


            <div

                data-civilization-intelligence-layer="active"

            >

                {civilizationState}

            </div>


        </section>

    );

}
