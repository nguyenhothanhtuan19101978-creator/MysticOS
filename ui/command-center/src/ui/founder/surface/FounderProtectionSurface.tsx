import type {

    ReactNode

}
from "react";


import type {

    FounderLockContract

}
from "../contracts/FounderLockContract";


import {

    FounderProtectionLock

}
from "./FounderProtectionLock";



interface Props {


    lock:

        FounderLockContract;



    children:

        ReactNode;

}



export function FounderProtectionSurface({

    lock,

    children

}:Props){



    return (

        <section


            data-founder-protection={

                lock.state

            }


            style={{


                position:

                    "relative",



                width:

                    "100%",



                height:

                    "100%"

            }}

        >


            <FounderProtectionLock

                lock={

                    lock

                }

            />


            {children}


        </section>

    );

}