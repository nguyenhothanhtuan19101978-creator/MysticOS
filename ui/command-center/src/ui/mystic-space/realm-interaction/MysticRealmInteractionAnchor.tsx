interface Props {

    realmId:
        string;

}



export function MysticRealmInteractionAnchor({

    realmId

}:Props){


    return (

        <div

            data-realm-interaction-anchor="true"

            data-realm-id={realmId}

        >

            <span

                data-presence-channel="ready"

            >

                Living Presence Interaction Ready

            </span>


        </div>

    );

}
