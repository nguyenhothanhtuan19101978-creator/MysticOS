interface Props {

    realmId:
        string;


    continuityState:
        string;

}



export function MysticRealmExperienceContinuityVisualizationSurface({

    realmId,

    continuityState

}: Props){


    return (

        <section

            data-realm-continuity-surface="true"

            data-realm-id={realmId}

        >

            <div

                data-continuity-state={continuityState}

            >

                Realm Experience Continuity:

                {" "}

                {continuityState}

            </div>


        </section>

    );

}
