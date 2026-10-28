interface Props {

    realmId:
        string;


    strategicPlanningState:
        string;

}



export function MysticRealmExperienceStrategicPlanningIntelligenceSurface({

    realmId,

    strategicPlanningState

}: Props){


    return (

        <section

            data-realm-strategic-planning-intelligence="true"

            data-realm-id={realmId}

        >

            <header

                data-strategic-planning-state={
                    strategicPlanningState
                }

            >

                Strategic Planning Intelligence

            </header>


            <div

                data-strategic-planning-layer="active"

            >

                {strategicPlanningState}

            </div>


        </section>

    );

}
