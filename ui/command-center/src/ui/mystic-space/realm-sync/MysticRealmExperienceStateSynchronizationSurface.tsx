interface Props {

    realmId:
        string;


    synchronizationState:
        string;

}



export function MysticRealmExperienceStateSynchronizationSurface({

    realmId,

    synchronizationState

}: Props){


    return (

        <section

            data-realm-state-synchronization="true"

            data-realm-id={realmId}

        >

            <div

                data-sync-state={synchronizationState}

            >

                Realm Experience Synchronization:

                {" "}

                {synchronizationState}

            </div>


        </section>

    );

}
