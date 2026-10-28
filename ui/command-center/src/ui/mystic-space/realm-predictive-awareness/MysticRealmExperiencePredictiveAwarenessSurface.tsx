interface Props {

    realmId:
        string;


    predictiveState:
        string;

}



export function MysticRealmExperiencePredictiveAwarenessSurface({

    realmId,

    predictiveState

}: Props){


    return (

        <section

            data-realm-predictive-awareness="true"

            data-realm-id={realmId}

        >

            <header

                data-predictive-state={predictiveState}

            >

                Predictive Awareness

            </header>


            <div

                data-predictive-awareness-layer="active"

            >

                {predictiveState}

            </div>


        </section>

    );

}
