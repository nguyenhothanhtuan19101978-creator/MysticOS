interface Props {

    realmId:
        string;


    evidenceState:
        string;

}



export function MysticRealmExperienceIntelligenceEvidenceSurface({

    realmId,

    evidenceState

}: Props){


    return (

        <section

            data-realm-intelligence-evidence="true"

            data-realm-id={realmId}

        >

            <header

                data-evidence-state={evidenceState}

            >

                Intelligence Evidence

            </header>


            <div

                data-intelligence-evidence-layer="active"

            >

                {evidenceState}

            </div>


        </section>

    );

}
