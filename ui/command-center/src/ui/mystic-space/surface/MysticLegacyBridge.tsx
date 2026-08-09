import type {

    ReactNode

}
from "react";


interface Props {


    enabled:

        boolean;



    children:

        ReactNode;

}



export function MysticLegacyBridge({

    enabled,

    children

}:Props){



    if(!enabled){

        return null;

    }



    return (

        <section


            data-mystic-legacy-bridge="active"

        >

            {children}


        </section>

    );

}