interface Props {

    realmId:
        string;

}


export function MysticRealmIdentityFrame({

    realmId

}:Props){


    return (

        <section

            data-realm-identity-frame="true"

        >

            <header>

                {realmId}

            </header>


            <div

                data-realm-presence-anchor="true"

            >

                Realm Spatial Identity

            </div>


        </section>

    );

}
