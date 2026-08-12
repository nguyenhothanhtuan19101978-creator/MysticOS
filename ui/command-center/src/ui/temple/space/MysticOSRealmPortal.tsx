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


import type {
    MysticOSRealmIdentityRuntime
} from "./MysticOSRealmIdentityRuntime";


import {
    MysticOSRealmArrivalExperience
} from "./MysticOSRealmArrivalExperience";


import {
    MysticOSRealmMemoryImprintLayer
} from "./MysticOSRealmMemoryImprintLayer";


import {
    MysticOSRealmIdentityLayer
} from "./MysticOSRealmIdentityLayer";



interface Props {

    portal:
        MysticOSRealmPortalContract;


    arrival?:
        MysticOSRealmArrivalState;


    memory?:
        MysticOSRealmMemoryImprint;


    identity?:
        MysticOSRealmIdentityRuntime;


    children?:
        ReactNode;

}



export function MysticOSRealmPortal({

    portal,

    arrival,

    memory,

    identity,

    children

}:Props){


    return (

        <section

            data-realm-portal="true"

            data-portal-id={
                portal.id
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



            {
                identity &&

                <MysticOSRealmIdentityLayer

                    identity={identity}

                />

            }


        </section>

    );

}