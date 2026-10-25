import type {

    ReactNode

}
from "react";


interface Props {


    active:

        boolean;



    onActivate?:

        () => void;



    children:

        ReactNode;

}



export function FounderActivationSurface({

    active,

    onActivate,

    children

}:Props){



    return (

        <section


            onClick={

                onActivate

            }


            data-founder-touch={

                active

                    ? "activated"

                    : "idle"

            }


            style={{


                position:

                    "relative",



                cursor:

                    "pointer"

            }}

        >

            {children}

        </section>

    );

}