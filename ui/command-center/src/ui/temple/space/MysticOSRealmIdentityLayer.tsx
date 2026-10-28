import type {

    MysticOSRealmIdentityRuntime

}
from "./MysticOSRealmIdentityRuntime";



interface Props {

    identity:

        MysticOSRealmIdentityRuntime;

}



export function MysticOSRealmIdentityLayer({

    identity

}:Props){


    return (

        <div

            data-realm-identity="true"

            data-realm-id={
                identity.realmId
            }

            data-visits={
                identity.visits
            }


            style={{

                position:"absolute",

                top:"24px",

                left:"24px",

                zIndex:50,

                pointerEvents:"none",

                color:"#ffffff",

                opacity:0.8,

                letterSpacing:"1px"

            }}

        >

            {identity.name}

        </div>

    );

}