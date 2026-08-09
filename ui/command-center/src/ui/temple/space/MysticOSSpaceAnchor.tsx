import type {

    ReactNode

}
from "react";



import type {

    MysticOSSpaceAnchorContract

}
from "../contracts/MysticOSSpaceAnchorContract";



interface Props {


    anchor:

        MysticOSSpaceAnchorContract;



    children:

        ReactNode;


}



export function MysticOSSpaceAnchor({

    anchor,

    children

}:Props){



    return (


        <section


            data-anchor-id={anchor.id}



            style={{


                position:"relative",


                width:"100%",


                minHeight:"260px",


                display:"flex",


                justifyContent:"center",


                alignItems:"center"



            }}



        >


            {children}


        </section>


    );


}