interface Props {

    realmId:
        string;


    healingState:
        string;

}



export function MysticRealmExperienceSelfHealingAwarenessSurface({

    realmId,

    healingState

}: Props){


    return (

        <section

            data-realm-self-healing-awareness="true"

            data-realm-id={realmId}

        >

            <header

                data-healing-state={healingState}

            >

                Self Healing Awareness

            </header>


            <div

                data-self-healing-awareness-layer="active"

            >

                {healingState}

            </div>


        </section>

    );

}
