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


    children:
        ReactNode;

}



export function MysticOSRealmPortal({

    portal,

    arrival,

    memory,

    children

}: Props) {


    if (!portal.active) {

        return null;

    }



    return (

        <section

            data-realm-portal="active"

            data-realm-id={
                portal.id
            }


            style={{

                position:"relative",

                width:"100%",

                height:"100%",

                flex:1,

                minHeight:0,

                display:"flex",

                flexDirection:"column",

                overflow:"hidden"

            }}

        >


            {
                arrival &&
                <MysticOSRealmArrivalExperience

                    arrival={
                        arrival
                    }

                />
            }



            {
                memory &&
                <MysticOSRealmMemoryImprintLayer

                    memory={
                        memory
                    }

                />
            }



            <div

                style={{

                    position:"relative",

                    width:"100%",

                    height:"100%",

                    flex:1,

                    minHeight:0

                }}

            >

                {children}

            </div>


        </section>

    );

}