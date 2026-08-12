interface Props {

    realmId:
        string;


    governanceState:
        string;

}



export function MysticRealmGovernanceAwarenessVisualizationSurface({

    realmId,

    governanceState

}: Props){


    return (

        <section

            data-realm-governance-awareness="true"

            data-realm-id={realmId}

        >

            <div

                data-governance-awareness-state={governanceState}

            >

                Governance Awareness:

                {" "}

                {governanceState}

            </div>


        </section>

    );

}
