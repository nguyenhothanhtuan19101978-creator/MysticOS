import type {
    ReactNode
}
from "react";


interface Props {

    children:
        ReactNode;

}



export function TempleInteractionLayer(
{
    children
}:Props
){


    return (

        <div

            style={{

                width:"100%",

                height:"100%",


                position:"relative"


            }}

        >

            {children}


        </div>

    );

}