import type {
    ReactNode
}
from "react";

import type {
    MysticOSRealmPortalContract
}
from "./MysticOSRealmPortalContract";

import type {
    MysticOSRealmArrivalState
}
from "./MysticOSRealmArrivalState";

import {
    MysticOSRealmArrivalExperience
}
from "./MysticOSRealmArrivalExperience";


interface Props {

    portal:

        MysticOSRealmPortalContract;


    arrival?:

        MysticOSRealmArrivalState;


    children?:

        ReactNode;

}



export function MysticOSRealmPortal({

    portal,

    arrival,

    children

}:Props){


    return (

        <section

            data-realm-portal="true"

            data-portal-id={
                portal.id
            }

            data-transition={
                portal.transition
            }


            style={{

                position:"relative",

                width:"100%",

                height:"100%",

                overflow:"hidden",

                display:"flex",

                flexDirection:"column"


            }}

        >


            {children}



            {
                arrival &&

                <MysticOSRealmArrivalExperience

                    arrival={
                        arrival
                    }

                />

            }


        </section>

    );

}