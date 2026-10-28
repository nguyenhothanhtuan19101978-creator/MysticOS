interface Props {

    realmId:
        string;


    governanceState:
        string;

}



export function MysticRealmExperienceGovernanceIntelligenceCommandSurface({

    realmId,

    governanceState

}: Props){


    return (

        <section

            data-realm-governance-intelligence-command="true"

            data-realm-id={realmId}

        >

            <div

                data-governance-intelligence-state={governanceState}

            >

                Governance Intelligence:

                {" "}

                {governanceState}

            </div>


        </section>

    );

}
