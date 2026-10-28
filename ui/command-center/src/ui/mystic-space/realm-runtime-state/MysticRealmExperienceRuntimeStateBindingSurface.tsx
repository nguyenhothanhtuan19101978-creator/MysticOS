interface Props {

    realmId:
        string;


    runtimeState:
        string;

}



export function MysticRealmExperienceRuntimeStateBindingSurface({

    realmId,

    runtimeState

}: Props){


    return (

        <section

            data-realm-runtime-state-binding="true"

            data-realm-id={realmId}

        >

            <div

                data-runtime-state={runtimeState}

            >

                Realm Runtime State:

                {" "}

                {runtimeState}

            </div>


        </section>

    );

}
