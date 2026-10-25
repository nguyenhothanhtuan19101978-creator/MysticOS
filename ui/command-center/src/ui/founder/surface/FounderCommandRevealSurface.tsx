import type {

    ReactNode

}
from "react";


import type {

    FounderCommandRevealContract

}
from "../animation/FounderCommandRevealContract";



interface Props {


    reveal:

        FounderCommandRevealContract;



    children:

        ReactNode;

}



export function FounderCommandRevealSurface({

    reveal,

    children

}:Props){



    const visible =

        reveal.state === "VISIBLE"

        ||

        reveal.state === "REVEALING";



    if(!visible){

        return null;

    }



    return (

        <div


            data-command-reveal={

                reveal.state

            }


            style={{


                opacity:

                    reveal.state === "VISIBLE"

                        ? 1

                        : 0.5,



                transition:

                    `${reveal.duration}ms ease`,



                transform:

                    reveal.state === "VISIBLE"

                        ? "scale(1)"

                        : "scale(0.96)"

            }}

        >

            {children}


        </div>

    );

}