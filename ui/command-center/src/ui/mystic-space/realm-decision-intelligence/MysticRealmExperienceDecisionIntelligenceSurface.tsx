interface Props {

    realmId:
        string;


    decisionState:
        string;

}



export function MysticRealmExperienceDecisionIntelligenceSurface({

    realmId,

    decisionState

}: Props){


    return (

        <section

            data-realm-decision-intelligence="true"

            data-realm-id={realmId}

        >

            <header

                data-decision-state={decisionState}

            >

                Decision Intelligence

            </header>


            <div

                data-decision-intelligence-layer="active"

            >

                {decisionState}

            </div>


        </section>

    );

}
