interface Props {

    realmId:
        string;


    awarenessState:
        string;

}



export function MysticRealmExperienceAutonomousAwarenessSurface({

    realmId,

    awarenessState

}: Props){


    return (

        <section

            data-realm-autonomous-awareness="true"

            data-realm-id={realmId}

        >

            <div

                data-autonomous-awareness-state={awarenessState}

            >

                Autonomous Awareness:

                {" "}

                {awarenessState}

            </div>


        </section>

    );

}
