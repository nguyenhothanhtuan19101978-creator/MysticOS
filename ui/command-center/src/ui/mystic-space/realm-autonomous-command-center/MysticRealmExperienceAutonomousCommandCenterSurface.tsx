interface Props {

    realmId:
        string;


    autonomousState:
        string;

}



export function MysticRealmExperienceAutonomousCommandCenterSurface({

    realmId,

    autonomousState

}: Props){


    return (

        <section

            data-realm-autonomous-command-center="true"

            data-realm-id={realmId}

        >

            <header

                data-autonomous-state={autonomousState}

            >

                Realm Autonomous Command Center

            </header>


            <div

                data-autonomous-command-layer="active"

            >

                {autonomousState}

            </div>


        </section>

    );

}
