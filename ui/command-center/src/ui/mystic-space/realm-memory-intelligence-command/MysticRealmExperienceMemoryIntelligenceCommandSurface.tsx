interface Props {

    realmId:
        string;


    memoryState:
        string;

}



export function MysticRealmExperienceMemoryIntelligenceCommandSurface({

    realmId,

    memoryState

}: Props){


    return (

        <section

            data-realm-memory-intelligence-command="true"

            data-realm-id={realmId}

        >

            <div

                data-memory-intelligence-state={memoryState}

            >

                Memory Intelligence:

                {" "}

                {memoryState}

            </div>


        </section>

    );

}
