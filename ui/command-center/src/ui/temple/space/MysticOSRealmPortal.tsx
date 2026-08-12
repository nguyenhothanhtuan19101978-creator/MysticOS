import type {
    ReactNode
} from "react";

import type {
    MysticOSRealmPortalContract
} from "./MysticOSRealmPortalContract";

import type {
    MysticOSRealmArrivalState
} from "./MysticOSRealmArrivalState";

import type {
    MysticOSRealmMemoryImprint
} from "./MysticOSRealmMemoryImprint";


import {
    MysticOSRealmArrivalExperience
} from "./MysticOSRealmArrivalExperience";

import {
    MysticOSRealmMemoryImprintLayer
} from "./MysticOSRealmMemoryImprintLayer";



interface Props {

    portal:

        MysticOSRealmPortalContract;


    arrival?:

        MysticOSRealmArrivalState;


    memory?:

        MysticOSRealmMemoryImprint;


    children?:

        ReactNode;

}



export function MysticOSRealmPortal({

    portal,

    arrival,

    memory,

    children

}: Props) {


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

                    arrival={arrival}

                />

            }



            {
                memory &&

                <MysticOSRealmMemoryImprintLayer

                    memory={memory}

                />

            }


        </section>

    );

}