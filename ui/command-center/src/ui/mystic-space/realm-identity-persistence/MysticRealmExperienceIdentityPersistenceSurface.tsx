interface Props {

    realmId:
        string;


    persistenceState:
        string;

}



export function MysticRealmExperienceIdentityPersistenceSurface({

    realmId,

    persistenceState

}: Props){


    return (

        <section

            data-realm-identity-persistence="true"

            data-realm-id={realmId}

        >

            <div

                data-persistence-state={persistenceState}

            >

                Realm Identity Persistence:

                {" "}

                {persistenceState}

            </div>


        </section>

    );

}
