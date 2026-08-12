import type {
    ReactNode
}
from "react";


import type {
    MysticOSRealmPortalContract
}
from "./MysticOSRealmPortalContract";
import {
    MysticOSRealmPortalVisual
}
from "./MysticOSRealmPortalVisual";


import {
    defaultRealmPortalIdentity
}
from "./MysticOSRealmPortalIdentity";

interface Props {

    portal:
        MysticOSRealmPortalContract;


    children:
        ReactNode;


    onEnter?:
    (
        realmId:string
    )=>void;

}



export function MysticOSRealmPortal({

    portal,

    children,

    onEnter

}:Props){


    if(!portal.active){

        return null;

    }


    return (

        <section

            data-portal-id={
                portal.id
            }

            data-realm-id={
                portal.realmId
            }

            data-portal-state={
                portal.transition
            }


            style={{

                position:"relative",

                width:"100%",

                height:"100%",

                display:"flex",

                justifyContent:"center",

                alignItems:"center",

                overflow:"hidden"

            }}


            onClick={()=>{

                onEnter?.(
                    portal.realmId
                );

            }}

        >

            <MysticOSRealmPortalVisual

    identity={
        defaultRealmPortalIdentity(
            portal.realmId
        )
    }


    active={
        portal.active
    }

>

    {children}

</MysticOSRealmPortalVisual>

        </section>

    );

}