import type {
    ReactNode
}
from "react";


import {
    MysticOSRealmPortalGlow
}
from "./MysticOSRealmPortalGlow";


import type {
    MysticOSRealmPortalIdentity
}
from "./MysticOSRealmPortalIdentity";



interface Props {

    identity:
        MysticOSRealmPortalIdentity;


    active:
        boolean;


    children:
        ReactNode;

}



export function MysticOSRealmPortalVisual({

    identity,

    active,

    children

}:Props){


    return (

        <div

            data-portal-visual={
                identity.realmId
            }


            style={{

                position:"relative",

                width:"100%",

                height:"100%",

                display:"flex",

                justifyContent:"center",

                alignItems:"center"

            }}

        >

            <MysticOSRealmPortalGlow

                active={
                    active
                }

            />


            <div

                style={{

                    position:"relative",

                    zIndex:1

                }}

            >

                {children}


            </div>


        </div>

    );

}